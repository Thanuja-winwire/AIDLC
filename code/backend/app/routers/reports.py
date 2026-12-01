import csv
import io
from collections import Counter, defaultdict
from datetime import date, datetime, timedelta
from decimal import Decimal

from fastapi import APIRouter, Depends, Query
from fastapi.responses import Response
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import (ParkingArea, ParkingRecord, Payment, RecordStatus, Role, Slot, User, Violation, utcnow)
from ..security import require_roles
from ..services import AppError
from ..services.reservations import expire_stale, reserved_slot_ids

router = APIRouter(prefix="/reports", tags=["reports"])
admin_only = require_roles(Role.ADMIN)


def _range(date_from: date, date_to: date) -> tuple[datetime, datetime]:
    if date_from > date_to:
        raise AppError(422, "VALIDATION", "date_from must not be after date_to")
    if (date_to - date_from).days > 366:
        raise AppError(422, "VALIDATION", "Date range is limited to 366 days")
    return datetime.combine(date_from, datetime.min.time()), datetime.combine(date_to + timedelta(days=1), datetime.min.time())


def _safe(v):
    """BR-29: neutralize spreadsheet formula injection."""
    if isinstance(v, str) and v[:1] in ("=", "+", "-", "@"):
        return "'" + v
    return v


def _csv(rows: list[dict], name: str) -> Response:
    buf = io.StringIO()
    if rows:
        w = csv.DictWriter(buf, fieldnames=list(rows[0].keys()))
        w.writeheader()
        for r in rows:
            w.writerow({k: _safe(v) for k, v in r.items()})
    return Response(buf.getvalue(), media_type="text/csv",
                    headers={"Content-Disposition": f'attachment; filename="{name}.csv"'})


def _respond(fmt: str, name: str, rows: list[dict], payload: dict):
    return _csv(rows, name) if fmt == "csv" else payload


def _f(d: Decimal) -> float:
    return float(Decimal(d or 0).quantize(Decimal("0.01")))


@router.get("/occupancy-now")
def occupancy_now(format: str = "json", db: Session = Depends(get_db), _: User = Depends(admin_only)):
    expire_stale(db)
    reserved = reserved_slot_ids(db)
    rows = []
    for a in db.query(ParkingArea).order_by(ParkingArea.id).all():
        c = Counter()
        for s in a.slots:
            c["OUT_OF_SERVICE" if s.status == "OUT_OF_SERVICE" else "OCCUPIED" if s.status == "OCCUPIED"
              else "RESERVED" if s.id in reserved else "AVAILABLE"] += 1
        total = len(a.slots)
        rows.append({"area": a.name, "total": total, "occupied": c["OCCUPIED"], "reserved": c["RESERVED"],
                     "available": c["AVAILABLE"], "out_of_service": c["OUT_OF_SERVICE"],
                     "occupancy_pct": round(100 * c["OCCUPIED"] / total, 1) if total else 0})
    return _respond(format, "occupancy-now", rows, {"rows": rows})


@router.get("/occupancy")
def occupancy(date_from: date, date_to: date, format: str = "json", db: Session = Depends(get_db),
              _: User = Depends(admin_only)):
    start, end = _range(date_from, date_to)
    now = utcnow()
    recs = (db.query(ParkingRecord).filter(ParkingRecord.entry_time < end)
            .filter((ParkingRecord.exit_time.is_(None)) | (ParkingRecord.exit_time > start)).all())
    rows = []
    day = start
    while day < end:
        nxt = day + timedelta(days=1)
        events, secs, entries, exits = [], 0.0, 0, 0
        for r in recs:
            a, b = max(r.entry_time, day), min(r.exit_time or now, nxt)
            if b > a:
                events += [(a, 1), (b, -1)]
                secs += (b - a).total_seconds()
            entries += day <= r.entry_time < nxt
            exits += bool(r.exit_time and day <= r.exit_time < nxt)
        cur = peak = 0
        for _, d in sorted(events, key=lambda e: (e[0], e[1])):
            cur += d
            peak = max(peak, cur)
        rows.append({"date": day.date().isoformat(), "entries": entries, "exits": exits, "peak_occupied": peak,
                     "avg_occupied": round(secs / 86400, 2)})
        day = nxt
    return _respond(format, "occupancy", rows, {"rows": rows})


@router.get("/revenue")
def revenue(date_from: date, date_to: date, format: str = "json", db: Session = Depends(get_db),
            _: User = Depends(admin_only)):
    start, end = _range(date_from, date_to)
    pays = (db.query(Payment).filter(Payment.paid_at >= start, Payment.paid_at < end).all())
    by_day, by_area = defaultdict(Decimal), defaultdict(Decimal)
    for p in pays:
        by_day[(p.paid_at.date().isoformat(), p.method)] += Decimal(p.amount)
        by_area[p.record.slot.area.name] += Decimal(p.amount)
    rows = [{"date": d, "method": m, "total": _f(t)} for (d, m), t in sorted(by_day.items())]
    outstanding = sum((Decimal(r.fee_amount) - Decimal(r.amount_paid)
                       for r in db.query(ParkingRecord).filter(ParkingRecord.status == RecordStatus.COMPLETED).all()
                       if r.fee_amount is not None and r.fee_amount > r.amount_paid), Decimal("0"))
    return _respond(format, "revenue", rows, {
        "rows": rows, "total": _f(sum(by_day.values(), Decimal("0"))),
        "by_area": [{"area": k, "total": _f(v)} for k, v in sorted(by_area.items())],
        "outstanding_balance": _f(outstanding)})


@router.get("/violations")
def violations(date_from: date, date_to: date, format: str = "json", db: Session = Depends(get_db),
               _: User = Depends(admin_only)):
    start, end = _range(date_from, date_to)
    agg = defaultdict(lambda: [0, Decimal("0")])
    for v in db.query(Violation).filter(Violation.created_at >= start, Violation.created_at < end).all():
        a = agg[(v.violation_type, v.status)]
        a[0] += 1
        a[1] += Decimal(v.fine_amount)
    rows = [{"type": t, "status": s, "count": c, "fine_total": _f(f)} for (t, s), (c, f) in sorted(agg.items())]
    return _respond(format, "violations", rows, {"rows": rows})

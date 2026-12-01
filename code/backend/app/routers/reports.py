import csv
import io
from collections import defaultdict
from datetime import date, datetime, timedelta
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, Query, Response
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import (
    ParkingArea,
    ParkingRecord,
    Payment,
    RecordStatus,
    Slot,
    SlotStatus,
    User,
    Violation,
    utcnow,
)
from ..security import admin_only
from ..services.reservations import effective_status, expire_stale, reserved_slot_ids

router = APIRouter(prefix="/reports", tags=["reports"])


def _range(date_from: date | None, date_to: date | None) -> tuple[date, date]:
    today = utcnow().date()
    date_to = date_to or today
    date_from = date_from or date_to - timedelta(days=6)
    if date_from > date_to:
        raise HTTPException(422, "'from' must not be after 'to'")
    if (date_to - date_from).days > 366:  # BR-29
        raise HTTPException(422, "Range cannot exceed 366 days")
    return date_from, date_to


def _csv_cell(value) -> str:
    text = "" if value is None else str(value)
    return "'" + text if text[:1] in ("=", "+", "-", "@") else text  # formula injection guard


def _respond(rows: list[dict], fmt: str, name: str):
    if fmt == "csv":
        buf = io.StringIO()
        if rows:
            writer = csv.writer(buf)
            writer.writerow(rows[0].keys())
            for r in rows:
                writer.writerow([_csv_cell(v) for v in r.values()])
        return Response(
            buf.getvalue(),
            media_type="text/csv",
            headers={"Content-Disposition": f'attachment; filename="{name}.csv"'},
        )
    return rows


def _days(d1: date, d2: date):
    d = d1
    while d <= d2:
        yield d
        d += timedelta(days=1)


@router.get("/occupancy")
def occupancy(
    date_from: date | None = Query(None, alias="from"),
    date_to: date | None = Query(None, alias="to"),
    format: str = "json",
    db: Session = Depends(get_db),
    _: User = Depends(admin_only),
):
    d1, d2 = _range(date_from, date_to)
    expire_stale(db)
    reserved = reserved_slot_ids(db)
    rows: list[dict] = []
    for area in db.scalars(select(ParkingArea).order_by(ParkingArea.name)).all():
        slots = db.scalars(select(Slot).where(Slot.area_id == area.id, Slot.is_active.is_(True))).all()
        c = defaultdict(int)
        for s in slots:
            c[effective_status(s, reserved)] += 1
        total = len(slots)
        rows.append(
            {
                "section": "current",
                "area": area.name,
                "total": total,
                "occupied": c[SlotStatus.OCCUPIED],
                "reserved": c[SlotStatus.RESERVED],
                "available": c[SlotStatus.AVAILABLE],
                "out_of_service": c[SlotStatus.OUT_OF_SERVICE],
                "occupancy_pct": round(100 * c[SlotStatus.OCCUPIED] / total, 1) if total else 0,
            }
        )
    # Daily peak/average from entry/exit intervals
    start = datetime.combine(d1, datetime.min.time())
    end = datetime.combine(d2 + timedelta(days=1), datetime.min.time())
    now = utcnow()
    recs = db.scalars(
        select(ParkingRecord).where(
            ParkingRecord.entry_time < end,
            (ParkingRecord.exit_time.is_(None)) | (ParkingRecord.exit_time > start),
        )
    ).all()
    for day in _days(d1, d2):
        ds = datetime.combine(day, datetime.min.time())
        de = ds + timedelta(days=1)
        events = []
        seconds = 0.0
        for r in recs:
            a = max(r.entry_time, ds)
            b = min(r.exit_time or now, de)
            if b > a:
                events += [(a, 1), (b, -1)]
                seconds += (b - a).total_seconds()
        peak = cur = 0
        for _, delta in sorted(events, key=lambda e: (e[0], e[1])):
            cur += delta
            peak = max(peak, cur)
        rows.append(
            {
                "section": "daily",
                "area": "ALL",
                "total": "",
                "occupied": peak,
                "reserved": "",
                "available": "",
                "out_of_service": "",
                "occupancy_pct": round(seconds / 86400, 2),  # average occupied slots
            }
            | {"date": day.isoformat()}
        )
    return _respond(rows, format, "occupancy")


@router.get("/revenue")
def revenue(
    date_from: date | None = Query(None, alias="from"),
    date_to: date | None = Query(None, alias="to"),
    format: str = "json",
    db: Session = Depends(get_db),
    _: User = Depends(admin_only),
):
    d1, d2 = _range(date_from, date_to)
    start = datetime.combine(d1, datetime.min.time())
    end = datetime.combine(d2 + timedelta(days=1), datetime.min.time())
    payments = db.scalars(select(Payment).where(Payment.paid_at >= start, Payment.paid_at < end)).all()
    agg: dict[tuple, Decimal] = defaultdict(Decimal)
    for p in payments:
        agg[(p.paid_at.date().isoformat(), p.record.slot.area.name, p.method.value)] += Decimal(p.amount)
    rows = [
        {"date": d, "area": a, "method": m, "total": str(t)} for (d, a, m), t in sorted(agg.items())
    ]
    outstanding = sum(
        (r.balance for r in db.scalars(select(ParkingRecord).where(ParkingRecord.status == RecordStatus.COMPLETED)).all()),
        Decimal("0"),
    )
    rows.append({"date": "", "area": "OUTSTANDING", "method": "", "total": str(outstanding)})
    return _respond(rows, format, "revenue")


@router.get("/traffic")
def traffic(
    date_from: date | None = Query(None, alias="from"),
    date_to: date | None = Query(None, alias="to"),
    format: str = "json",
    db: Session = Depends(get_db),
    _: User = Depends(admin_only),
):
    d1, d2 = _range(date_from, date_to)
    start = datetime.combine(d1, datetime.min.time())
    end = datetime.combine(d2 + timedelta(days=1), datetime.min.time())
    entries: dict[str, int] = defaultdict(int)
    exits: dict[str, int] = defaultdict(int)
    for r in db.scalars(select(ParkingRecord).where(ParkingRecord.entry_time >= start, ParkingRecord.entry_time < end)):
        entries[r.entry_time.date().isoformat()] += 1
    for r in db.scalars(select(ParkingRecord).where(ParkingRecord.exit_time >= start, ParkingRecord.exit_time < end)):
        exits[r.exit_time.date().isoformat()] += 1
    rows = [
        {"date": d.isoformat(), "entries": entries[d.isoformat()], "exits": exits[d.isoformat()]}
        for d in _days(d1, d2)
    ]
    return _respond(rows, format, "traffic")


@router.get("/violations")
def violations(
    date_from: date | None = Query(None, alias="from"),
    date_to: date | None = Query(None, alias="to"),
    format: str = "json",
    db: Session = Depends(get_db),
    _: User = Depends(admin_only),
):
    d1, d2 = _range(date_from, date_to)
    start = datetime.combine(d1, datetime.min.time())
    end = datetime.combine(d2 + timedelta(days=1), datetime.min.time())
    agg: dict[tuple, list] = defaultdict(lambda: [0, Decimal("0")])
    for v in db.scalars(select(Violation).where(Violation.created_at >= start, Violation.created_at < end)):
        item = agg[(v.violation_type.value, v.status.value)]
        item[0] += 1
        item[1] += Decimal(v.fine_amount)
    rows = [
        {"type": t, "status": s, "count": c, "fine_total": str(f)} for (t, s), (c, f) in sorted(agg.items())
    ]
    return _respond(rows, format, "violations")

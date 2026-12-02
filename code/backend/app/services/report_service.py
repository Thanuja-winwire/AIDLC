from datetime import datetime
from decimal import Decimal

from sqlalchemy.orm import Session

from app.errors import BadRequestError
from app.models import (
    ParkingArea, ParkingSession, Payment, Reservation, ReservationStatus, Slot, SlotStatus,
    Violation, utcnow,
)
from app.schemas import OccupancyOut, RangeReportRow
from app.services.reservation_service import expire_stale

ZERO = Decimal("0.00")


def occupancy(db: Session) -> list[OccupancyOut]:
    expire_stale(db)
    now = utcnow()
    occupied_ids = {
        r[0] for r in db.query(ParkingSession.slot_id).filter(ParkingSession.exit_time.is_(None))
    }
    reserved_ids = {
        r[0] for r in db.query(Reservation.slot_id).filter(
            Reservation.status == ReservationStatus.active,
            Reservation.start_time <= now, Reservation.end_time > now,
        )
    } - occupied_ids
    rows = []
    for area in db.query(ParkingArea).order_by(ParkingArea.name).all():
        slots = db.query(Slot).filter(Slot.area_id == area.id).all()
        total = len(slots)
        oos = sum(1 for s in slots if s.status == SlotStatus.out_of_service)
        occ = sum(1 for s in slots if s.status != SlotStatus.out_of_service and s.id in occupied_ids)
        res = sum(1 for s in slots if s.status != SlotStatus.out_of_service and s.id in reserved_ids)
        usable = total - oos
        pct = round((occ + res) / usable * 100, 1) if usable else 0.0
        rows.append(OccupancyOut(
            area_id=area.id, area_name=area.name, total=total, occupied=occ, reserved=res,
            out_of_service=oos, available=total - occ - res - oos, occupancy_pct=pct,
        ))
    return rows


def range_report(db: Session, start: datetime, end: datetime) -> list[RangeReportRow]:
    if end < start:
        raise BadRequestError("'to' must not be before 'from'")
    rows: dict[int, dict] = {}
    names: dict[int, str] = {}
    for area in db.query(ParkingArea).all():
        names[area.id] = area.name
        rows[area.id] = dict(entries=0, exits=0, fee=ZERO, fine=ZERO, violations=0)
    rows[0] = dict(entries=0, exits=0, fee=ZERO, fine=ZERO, violations=0)
    names[0] = "Unassigned"

    def area_of_slot(slot_id: int) -> int:
        slot = db.get(Slot, slot_id)
        return slot.area_id if slot else 0

    for s in db.query(ParkingSession).filter(
        ParkingSession.entry_time >= start, ParkingSession.entry_time <= end
    ):
        rows[area_of_slot(s.slot_id)]["entries"] += 1
    for s in db.query(ParkingSession).filter(
        ParkingSession.exit_time.is_not(None),
        ParkingSession.exit_time >= start, ParkingSession.exit_time <= end,
    ):
        rows[area_of_slot(s.slot_id)]["exits"] += 1

    for p in db.query(Payment).filter(Payment.paid_at >= start, Payment.paid_at <= end):
        if p.session_id is not None:
            sess = db.get(ParkingSession, p.session_id)
            rows[area_of_slot(sess.slot_id)]["fee"] += p.amount
        elif p.violation_id is not None:
            rows[_violation_area(db, db.get(Violation, p.violation_id))]["fine"] += p.amount

    for v in db.query(Violation).filter(Violation.logged_at >= start, Violation.logged_at <= end):
        rows[_violation_area(db, v)]["violations"] += 1

    result = []
    for area_id, r in rows.items():
        if area_id == 0 and not (r["entries"] or r["exits"] or r["fee"] or r["fine"] or r["violations"]):
            continue
        result.append(RangeReportRow(
            area_id=area_id, area_name=names[area_id], entries=r["entries"], exits=r["exits"],
            fee_revenue=r["fee"], fine_revenue=r["fine"], violations=r["violations"],
        ))
    return sorted(result, key=lambda x: (x.area_id == 0, x.area_name))


def _violation_area(db: Session, v: Violation) -> int:
    """A violation belongs to the area of the vehicle's latest session at or before it."""
    s = (
        db.query(ParkingSession)
        .filter(ParkingSession.vehicle_id == v.vehicle_id, ParkingSession.entry_time <= v.logged_at)
        .order_by(ParkingSession.entry_time.desc())
        .first()
    )
    if s is None:
        return 0
    slot = db.get(Slot, s.slot_id)
    return slot.area_id if slot else 0

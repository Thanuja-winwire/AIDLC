"""Reservation rules: BR-11..BR-16, BR-13 (row lock + overlap check in one transaction)."""
from datetime import datetime, timedelta, timezone

from sqlalchemy import select
from sqlalchemy.orm import Session

from ..config import get_settings
from ..models import (
    ParkingRecord,
    RecordStatus,
    Reservation,
    ReservationStatus,
    Role,
    Slot,
    SlotStatus,
    User,
    Vehicle,
    utcnow,
)
from . import ServiceError
from .audit import log_audit


def to_naive_utc(dt: datetime) -> datetime:
    if dt.tzinfo is not None:
        return dt.astimezone(timezone.utc).replace(tzinfo=None)
    return dt


def grace() -> timedelta:
    return timedelta(minutes=get_settings().reservation_grace_minutes)


def expire_stale(db: Session) -> None:
    """BR-15: unclaimed reservations expire once start + grace has passed, or end has passed."""
    now = utcnow()
    stale = db.scalars(
        select(Reservation).where(
            Reservation.status == ReservationStatus.ACTIVE,
            (Reservation.start_time < now - grace()) | (Reservation.end_time < now),
        )
    ).all()
    for r in stale:
        r.status = ReservationStatus.EXPIRED
    if stale:
        db.flush()


def reserved_slot_ids(db: Session, now: datetime | None = None) -> set[int]:
    """Slots shown as RESERVED: an ACTIVE reservation whose claim window includes now."""
    now = now or utcnow()
    rows = db.scalars(
        select(Reservation.slot_id).where(
            Reservation.status == ReservationStatus.ACTIVE,
            Reservation.start_time <= now + grace(),
            Reservation.end_time > now,
        )
    ).all()
    return set(rows)


def effective_status(slot: Slot, reserved_ids: set[int]) -> SlotStatus:
    if slot.status == SlotStatus.AVAILABLE and slot.id in reserved_ids:
        return SlotStatus.RESERVED
    return slot.status


def lock_slot(db: Session, slot_id: int) -> Slot | None:
    return db.scalar(select(Slot).where(Slot.id == slot_id).with_for_update())


def create_reservation(
    db: Session, customer: User, vehicle_id: int, slot_id: int, start: datetime, end: datetime
) -> Reservation:
    s = get_settings()
    now = utcnow()
    start, end = to_naive_utc(start), to_naive_utc(end)
    if start >= end:
        raise ServiceError(422, "start_time must be before end_time")
    if start < now - timedelta(minutes=1):
        raise ServiceError(422, "start_time cannot be in the past")
    if end - start > timedelta(hours=s.reservation_max_hours):
        raise ServiceError(422, f"Reservation cannot exceed {s.reservation_max_hours} hours")

    vehicle = db.get(Vehicle, vehicle_id)
    if vehicle is None or vehicle.owner_id != customer.id:  # BR-11, BR-2
        raise ServiceError(404, "Vehicle not found")

    expire_stale(db)
    slot = lock_slot(db, slot_id)
    if slot is None or not slot.is_active or not slot.area.is_active:
        raise ServiceError(404, "Slot not found")
    if slot.status == SlotStatus.OUT_OF_SERVICE:
        raise ServiceError(409, "Slot is out of service")
    if slot.vehicle_type != vehicle.vehicle_type:
        raise ServiceError(422, "Slot type does not match vehicle type")
    if slot.status == SlotStatus.OCCUPIED and start <= now + grace():
        raise ServiceError(409, "Slot is currently occupied")

    clash = db.scalar(
        select(Reservation.id).where(
            Reservation.slot_id == slot.id,
            Reservation.status == ReservationStatus.ACTIVE,
            Reservation.start_time < end,
            Reservation.end_time > start,
        )
    )
    if clash:
        raise ServiceError(409, "Slot is already reserved for that time window")
    own_clash = db.scalar(
        select(Reservation.id).where(
            Reservation.vehicle_id == vehicle.id,
            Reservation.status == ReservationStatus.ACTIVE,
            Reservation.start_time < end,
            Reservation.end_time > start,
        )
    )
    if own_clash:  # BR-16
        raise ServiceError(409, "Vehicle already has a reservation in that window")

    res = Reservation(
        customer_id=customer.id, vehicle_id=vehicle.id, slot_id=slot.id, start_time=start, end_time=end
    )
    db.add(res)
    db.flush()
    log_audit(db, customer.id, "RESERVATION_CREATE", "Reservation", res.id, {"slot_id": slot.id})
    db.commit()
    return res


def cancel_reservation(db: Session, user: User, reservation_id: int) -> Reservation:
    res = db.get(Reservation, reservation_id)
    if res is None or (user.role == Role.CUSTOMER and res.customer_id != user.id):
        raise ServiceError(404, "Reservation not found")
    if res.status != ReservationStatus.ACTIVE:  # BR-14
        raise ServiceError(409, "Only active reservations can be cancelled")
    claimed = db.scalar(
        select(ParkingRecord.id).where(
            ParkingRecord.reservation_id == res.id, ParkingRecord.status == RecordStatus.ACTIVE
        )
    )
    if claimed:
        raise ServiceError(409, "Reservation already in use")
    res.status = ReservationStatus.CANCELLED
    log_audit(db, user.id, "RESERVATION_CANCEL", "Reservation", res.id)
    db.commit()
    return res

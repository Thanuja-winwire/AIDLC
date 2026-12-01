import threading
from datetime import timedelta

from sqlalchemy.orm import Session

from ..models import (Reservation, ReservationStatus, Slot, SlotStatus, User, Vehicle, utcnow)
from . import AppError
from . import audit

GRACE = timedelta(minutes=30)
MAX_DURATION = timedelta(hours=24)
_create_lock = threading.Lock()  # serializes creation on SQLite, where row locks are a no-op


def expire_stale(db: Session) -> None:
    """BR-15: ACTIVE reservations unclaimed 30 minutes after start become EXPIRED."""
    cutoff = utcnow() - GRACE
    n = (db.query(Reservation)
         .filter(Reservation.status == ReservationStatus.ACTIVE, Reservation.start_time < cutoff)
         .update({"status": ReservationStatus.EXPIRED}, synchronize_session=False))
    if n:
        db.commit()


def reserved_slot_ids(db: Session) -> set[int]:
    """Slots currently held by an ACTIVE reservation (start-30min <= now <= start+30min)."""
    now = utcnow()
    rows = (db.query(Reservation.slot_id)
            .filter(Reservation.status == ReservationStatus.ACTIVE,
                    Reservation.start_time <= now + GRACE, Reservation.end_time > now).all())
    return {r[0] for r in rows}


def overlapping(db: Session, slot_id: int, start, end):
    return (db.query(Reservation)
            .filter(Reservation.slot_id == slot_id, Reservation.status == ReservationStatus.ACTIVE,
                    Reservation.start_time < end, Reservation.end_time > start))


def create_reservation(db: Session, user: User, data) -> Reservation:
    expire_stale(db)
    now = utcnow()
    start, end = data.start_time, data.end_time
    if start >= end:
        raise AppError(422, "VALIDATION", "Start time must be before end time")
    if start < now - timedelta(minutes=1):
        raise AppError(422, "VALIDATION", "Start time cannot be in the past")
    if end - start > MAX_DURATION:
        raise AppError(422, "VALIDATION", "A reservation can last at most 24 hours")
    vehicle = db.get(Vehicle, data.vehicle_id)
    if vehicle is None or vehicle.owner_id != user.id:  # BR-11 / BR-2
        raise AppError(404, "NOT_FOUND", "Vehicle not found")
    with _create_lock:
        slot = db.get(Slot, data.slot_id, with_for_update=True)
        if slot is None or not slot.area.is_active:
            raise AppError(404, "NOT_FOUND", "Slot not found")
        if slot.vehicle_type != vehicle.vehicle_type:
            raise AppError(422, "VALIDATION", "Slot type does not match the vehicle type")
        if slot.status == SlotStatus.OUT_OF_SERVICE:
            raise AppError(409, "CONFLICT", "Slot is out of service")
        if slot.status == SlotStatus.OCCUPIED and start <= now + GRACE:
            raise AppError(409, "CONFLICT", "Slot is currently occupied")
        if overlapping(db, slot.id, start, end).first():
            raise AppError(409, "CONFLICT", "Slot is already reserved for that time")
        clash = (db.query(Reservation)
                 .filter(Reservation.vehicle_id == vehicle.id, Reservation.status == ReservationStatus.ACTIVE,
                         Reservation.start_time < end, Reservation.end_time > start).first())
        if clash:
            raise AppError(409, "CONFLICT", "This vehicle already has a reservation in that window")
        res = Reservation(customer_id=user.id, vehicle_id=vehicle.id, slot_id=slot.id,
                          start_time=start, end_time=end, status=ReservationStatus.ACTIVE)
        db.add(res)
        db.flush()
        audit.log(db, user.id, "RESERVATION_CREATE", "Reservation", res.id,
                  {"slot_id": slot.id, "vehicle_id": vehicle.id})
        db.commit()
    return res


def cancel_reservation(db: Session, user: User, reservation_id: int) -> Reservation:
    expire_stale(db)
    res = db.get(Reservation, reservation_id)
    if res is None or (user.role == "CUSTOMER" and res.customer_id != user.id):
        raise AppError(404, "NOT_FOUND", "Reservation not found")
    if res.status != ReservationStatus.ACTIVE:
        raise AppError(409, "CONFLICT", "Only active reservations can be cancelled")
    res.status = ReservationStatus.CANCELLED
    audit.log(db, user.id, "RESERVATION_CANCEL", "Reservation", res.id)
    db.commit()
    return res


def reservation_out(r: Reservation) -> dict:
    return {"id": r.id, "customer_id": r.customer_id, "vehicle_id": r.vehicle_id, "plate": r.vehicle.plate,
            "slot_id": r.slot_id, "slot_number": r.slot.number, "area_name": r.slot.area.name,
            "start_time": r.start_time, "end_time": r.end_time, "status": r.status}

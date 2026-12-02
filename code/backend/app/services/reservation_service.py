from datetime import timedelta
from typing import Optional

from sqlalchemy.orm import Session

from app.config import settings
from app.errors import BadRequestError, ConflictError, NotFoundError, PermissionDeniedError
from app.models import (
    Reservation, ReservationStatus, Role, Slot, SlotStatus, User, Vehicle, utcnow,
)
from app.schemas import ReservationCreate, ReservationOut


def expire_stale(db: Session) -> None:
    """BR-RES-7: active reservations not entered within the grace period expire."""
    cutoff = utcnow() - timedelta(minutes=settings.RESERVATION_GRACE_MINUTES)
    stale = (
        db.query(Reservation)
        .filter(Reservation.status == ReservationStatus.active, Reservation.start_time < cutoff)
        .all()
    )
    for r in stale:
        r.status = ReservationStatus.expired
    if stale:
        db.commit()


def to_out(r: Reservation) -> ReservationOut:
    out = ReservationOut.model_validate(r)
    out.slot_number = r.slot.number
    out.area_id = r.slot.area_id
    out.plate_number = r.vehicle.plate_number
    return out


def create(db: Session, user: User, data: ReservationCreate) -> Reservation:
    vehicle = db.get(Vehicle, data.vehicle_id)
    if vehicle is None:
        raise NotFoundError("Vehicle not found")
    if user.role == Role.customer and vehicle.owner_id != user.id:
        raise PermissionDeniedError("You can only reserve for your own vehicles")
    slot = db.get(Slot, data.slot_id)
    if slot is None:
        raise NotFoundError("Slot not found")
    if slot.status == SlotStatus.out_of_service:
        raise ConflictError("Slot is out of service")
    if slot.vehicle_type != vehicle.vehicle_type:
        raise BadRequestError("Vehicle type does not match the slot type")
    if data.end_time <= data.start_time:
        raise BadRequestError("End time must be after start time")
    if data.start_time < utcnow() - timedelta(minutes=1):
        raise BadRequestError("Start time cannot be in the past")

    expire_stale(db)
    active = Reservation.status == ReservationStatus.active
    overlap = (Reservation.start_time < data.end_time) & (Reservation.end_time > data.start_time)
    if db.query(Reservation).filter(active, overlap, Reservation.slot_id == slot.id).first():
        raise ConflictError("The slot is already reserved for that period")
    if db.query(Reservation).filter(active, overlap, Reservation.vehicle_id == vehicle.id).first():
        raise ConflictError("The vehicle already has a reservation for that period")

    res = Reservation(
        slot_id=slot.id, vehicle_id=vehicle.id, customer_id=vehicle.owner_id,
        start_time=data.start_time, end_time=data.end_time,
    )
    db.add(res)
    db.commit()
    db.refresh(res)
    return res


def list_reservations(
    db: Session, user: User, status: Optional[ReservationStatus] = None,
    vehicle_id: Optional[int] = None,
) -> list[Reservation]:
    expire_stale(db)
    q = db.query(Reservation)
    if user.role == Role.customer:
        q = q.filter(Reservation.customer_id == user.id)
    if status:
        q = q.filter(Reservation.status == status)
    if vehicle_id:
        q = q.filter(Reservation.vehicle_id == vehicle_id)
    return q.order_by(Reservation.start_time.desc()).all()


def cancel(db: Session, user: User, reservation_id: int) -> Reservation:
    expire_stale(db)
    res = db.get(Reservation, reservation_id)
    if res is None or (user.role == Role.customer and res.customer_id != user.id):
        raise NotFoundError("Reservation not found")
    if res.status != ReservationStatus.active:
        raise ConflictError("Only active reservations can be cancelled")
    if utcnow() >= res.start_time:
        raise ConflictError("A reservation cannot be cancelled after it has started")
    res.status = ReservationStatus.cancelled
    db.commit()
    db.refresh(res)
    return res

from decimal import Decimal
from typing import Optional

from sqlalchemy.orm import Session

from app.errors import BadRequestError, ConflictError, NotFoundError
from app.models import (
    ParkingSession, PaymentStatus, Reservation, ReservationStatus, Role, Slot, SlotStatus,
    User, Vehicle, utcnow,
)
from app.schemas import EntryRequest, SessionOut
from app.services import billing_service
from app.services.reservation_service import expire_stale


def to_out(s: ParkingSession) -> SessionOut:
    outstanding = Decimal("0.00")
    if s.exit_time is not None and s.payment_status == PaymentStatus.unpaid and s.fee_amount:
        outstanding = s.fee_amount
    return SessionOut(
        id=s.id, vehicle_id=s.vehicle_id, plate_number=s.vehicle.plate_number,
        slot_id=s.slot_id, slot_number=s.slot.number, area_id=s.slot.area_id,
        reservation_id=s.reservation_id, entry_time=s.entry_time, exit_time=s.exit_time,
        fee_amount=s.fee_amount, payment_status=s.payment_status, outstanding=outstanding,
    )


def record_entry(db: Session, user: User, data: EntryRequest) -> ParkingSession:
    expire_stale(db)
    vehicle = db.get(Vehicle, data.vehicle_id)
    if vehicle is None:
        raise NotFoundError("Vehicle not found")
    slot = db.get(Slot, data.slot_id)
    if slot is None:
        raise NotFoundError("Slot not found")
    if slot.vehicle_type != vehicle.vehicle_type:
        raise BadRequestError("Vehicle type does not match the slot type")
    if slot.status == SlotStatus.out_of_service:
        raise ConflictError("Slot is out of service")

    open_ = ParkingSession.exit_time.is_(None)
    if db.query(ParkingSession).filter(open_, ParkingSession.vehicle_id == vehicle.id).first():
        raise ConflictError("This vehicle is already parked")
    if db.query(ParkingSession).filter(open_, ParkingSession.slot_id == slot.id).first():
        raise ConflictError("This slot is already occupied")

    now = utcnow()
    covering = (
        db.query(Reservation)
        .filter(
            Reservation.status == ReservationStatus.active,
            Reservation.start_time <= now, Reservation.end_time >= now,
        )
    )
    own = covering.filter(Reservation.vehicle_id == vehicle.id).first()
    reservation_id = None
    if own is not None:
        if own.slot_id != slot.id:
            raise ConflictError("This vehicle has a reservation for a different slot")
        own.status = ReservationStatus.completed
        reservation_id = own.id
    elif covering.filter(Reservation.slot_id == slot.id).first() is not None:
        raise ConflictError("This slot is reserved for another vehicle")

    session = ParkingSession(
        vehicle_id=vehicle.id, slot_id=slot.id, reservation_id=reservation_id,
        entry_time=now, payment_status=PaymentStatus.unpaid, recorded_by=user.id,
    )
    slot.status = SlotStatus.occupied
    db.add(session)
    db.commit()
    db.refresh(session)
    return session


def record_exit(db: Session, user: User, session_id: int) -> ParkingSession:
    session = db.get(ParkingSession, session_id)
    if session is None:
        raise NotFoundError("Parking session not found")
    if session.exit_time is not None:
        raise ConflictError("This session has already ended")
    now = max(utcnow(), session.entry_time)  # BR-EXT-1: exit is never before entry
    fee = billing_service.calculate_fee(db, session.vehicle.vehicle_type, session.entry_time, now)
    session.exit_time = now
    session.fee_amount = fee
    session.payment_status = PaymentStatus.paid if fee == 0 else PaymentStatus.unpaid
    session.slot.status = SlotStatus.available
    db.commit()
    db.refresh(session)
    return session


def get_session(db: Session, user: User, session_id: int) -> ParkingSession:
    session = db.get(ParkingSession, session_id)
    if session is None or (user.role == Role.customer and session.vehicle.owner_id != user.id):
        raise NotFoundError("Parking session not found")
    return session


def list_sessions(
    db: Session, user: User, active: Optional[bool] = None, unpaid: Optional[bool] = None,
    vehicle_id: Optional[int] = None,
) -> list[ParkingSession]:
    q = db.query(ParkingSession).join(Vehicle, Vehicle.id == ParkingSession.vehicle_id)
    if user.role == Role.customer:
        q = q.filter(Vehicle.owner_id == user.id)
    if active is True:
        q = q.filter(ParkingSession.exit_time.is_(None))
    elif active is False:
        q = q.filter(ParkingSession.exit_time.is_not(None))
    if unpaid:
        q = q.filter(
            ParkingSession.exit_time.is_not(None),
            ParkingSession.payment_status == PaymentStatus.unpaid,
        )
    if vehicle_id:
        q = q.filter(ParkingSession.vehicle_id == vehicle_id)
    return q.order_by(ParkingSession.entry_time.desc()).all()

import math
from datetime import datetime
from decimal import Decimal

from sqlalchemy.orm import Session

from app.errors import BadRequestError, ConflictError, NotFoundError
from app.models import (
    ParkingSession, PaymentStatus, Payment, Rate, User, VehicleType, utcnow,
)
from app.schemas import PaymentCreate, RateUpdate

CENTS = Decimal("0.01")


def list_rates(db: Session) -> list[Rate]:
    return db.query(Rate).order_by(Rate.id).all()


def set_rate(db: Session, vehicle_type: VehicleType, data: RateUpdate) -> Rate:
    rate = db.query(Rate).filter(Rate.vehicle_type == vehicle_type).first()
    if rate is None:
        rate = Rate(vehicle_type=vehicle_type, hourly_rate=data.hourly_rate)
        db.add(rate)
    else:
        rate.hourly_rate = data.hourly_rate
    db.commit()
    db.refresh(rate)
    return rate


def calculate_fee(db: Session, vehicle_type: VehicleType, entry: datetime, exit_: datetime) -> Decimal:
    """BR-FEE-1: max(1, ceil(minutes / 60)) x hourly rate; no grace period."""
    rate = db.query(Rate).filter(Rate.vehicle_type == vehicle_type).first()
    if rate is None:
        raise ConflictError(f"No hourly rate is configured for {vehicle_type.value}")
    minutes = (exit_ - entry).total_seconds() / 60
    hours = max(1, math.ceil(minutes / 60))
    return (Decimal(hours) * rate.hourly_rate).quantize(CENTS)


def pay_session(db: Session, user: User, session_id: int, data: PaymentCreate) -> Payment:
    session = db.get(ParkingSession, session_id)
    if session is None:
        raise NotFoundError("Parking session not found")
    if session.exit_time is None:
        raise ConflictError("The vehicle has not exited yet")
    if session.payment_status == PaymentStatus.paid:
        raise ConflictError("This session is already paid")
    if data.amount != session.fee_amount:
        raise BadRequestError(f"Payment must equal the outstanding fee of {session.fee_amount}")
    payment = Payment(
        session_id=session.id, amount=data.amount, method=data.method,
        paid_at=utcnow(), recorded_by=user.id,
    )
    session.payment_status = PaymentStatus.paid
    db.add(payment)
    db.commit()
    db.refresh(payment)
    return payment

from typing import Optional

from sqlalchemy.orm import Session

from app.errors import BadRequestError, ConflictError, NotFoundError
from app.models import (
    Payment, Role, User, Vehicle, Violation, ViolationStatus, utcnow,
)
from app.schemas import PaymentCreate, ViolationCreate, ViolationOut


def to_out(v: Violation) -> ViolationOut:
    out = ViolationOut.model_validate(v)
    out.plate_number = v.vehicle.plate_number
    return out


def log(db: Session, user: User, data: ViolationCreate) -> Violation:
    if db.get(Vehicle, data.vehicle_id) is None:
        raise NotFoundError("Vehicle not found")
    v = Violation(
        vehicle_id=data.vehicle_id, type=data.type, notes=data.notes,
        fine_amount=data.fine_amount, logged_by=user.id,
    )
    db.add(v)
    db.commit()
    db.refresh(v)
    return v


def list_violations(
    db: Session, user: User, status: Optional[ViolationStatus] = None,
    vehicle_id: Optional[int] = None,
) -> list[Violation]:
    q = db.query(Violation).join(Vehicle, Vehicle.id == Violation.vehicle_id)
    if user.role == Role.customer:
        q = q.filter(Vehicle.owner_id == user.id)
    if status:
        q = q.filter(Violation.status == status)
    if vehicle_id:
        q = q.filter(Violation.vehicle_id == vehicle_id)
    return q.order_by(Violation.logged_at.desc()).all()


def _get_open(db: Session, violation_id: int) -> Violation:
    v = db.get(Violation, violation_id)
    if v is None:
        raise NotFoundError("Violation not found")
    if v.status != ViolationStatus.open:
        raise ConflictError(f"Violation is already {v.status.value}")
    return v


def pay(db: Session, user: User, violation_id: int, data: PaymentCreate) -> Payment:
    v = _get_open(db, violation_id)
    if data.amount != v.fine_amount:
        raise BadRequestError(f"Payment must equal the fine of {v.fine_amount}")
    payment = Payment(
        violation_id=v.id, amount=data.amount, method=data.method,
        paid_at=utcnow(), recorded_by=user.id,
    )
    v.status = ViolationStatus.paid
    db.add(payment)
    db.commit()
    db.refresh(payment)
    return payment


def waive(db: Session, violation_id: int) -> Violation:
    v = _get_open(db, violation_id)
    v.status = ViolationStatus.waived
    db.commit()
    db.refresh(v)
    return v

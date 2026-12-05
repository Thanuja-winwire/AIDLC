from datetime import date
from decimal import Decimal

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.errors import forbidden, invalid_state, validation_error
from app.models.entities import Milestone, Payment, User
from app.schemas.api import PaymentCreate
from app.services.access import contract_for_user, milestone_for_user


def payment_out(db: Session, p: Payment) -> dict:
    milestone = db.get(Milestone, p.milestone_id)
    return {
        "id": p.id,
        "milestone_id": p.milestone_id,
        "milestone_title": milestone.title if milestone else None,
        "contract_id": milestone.contract_id if milestone else None,
        "recorded_by": p.recorded_by,
        "amount": p.amount,
        "paid_on": p.paid_on,
        "method_note": p.method_note,
        "status": p.status,
    }


def record_payment(db: Session, user: User, milestone_id: int, data: PaymentCreate) -> Payment:
    if user.role not in ("client", "admin"):
        raise forbidden("Only the Client or an Admin can record payments")
    milestone, contract = milestone_for_user(db, user, milestone_id)
    if user.role == "client" and contract.client_id != user.id:
        raise forbidden()
    if contract.status == "cancelled":
        raise invalid_state("Payments cannot be recorded on a cancelled contract")
    if data.status != "failed":
        existing = sum(db.scalars(select(Payment.amount).where(Payment.milestone_id == milestone.id, Payment.status != "failed")), Decimal("0"))
        if existing + data.amount > milestone.amount:
            raise validation_error(f"payments ({existing + data.amount}) cannot exceed the milestone amount ({milestone.amount})")
    p = Payment(milestone_id=milestone.id, recorded_by=user.id, amount=data.amount, paid_on=data.paid_on or date.today(), method_note=(data.method_note or "").strip() or None, status=data.status)
    db.add(p)
    db.commit()
    return p


def contract_payment_summary(db: Session, user: User, contract_id: int) -> dict:
    contract = contract_for_user(db, user, contract_id)
    payments = list(db.scalars(select(Payment).join(Milestone, Payment.milestone_id == Milestone.id).where(Milestone.contract_id == contract.id).order_by(Payment.id)))
    total = sum((p.amount for p in payments if p.status == "paid"), Decimal("0"))
    return {"contract_amount": contract.amount, "total_paid": total, "payments": [payment_out(db, p) for p in payments]}

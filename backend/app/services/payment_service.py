from decimal import Decimal

from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.order import Order
from app.models.payment import Payment
from app.models.user import User


def payment_state(total, amount_paid) -> str:
    """Derived payment state (BR-26): Paid when paid >= total, overpayment allowed."""
    total = Decimal(str(total or 0))
    paid = Decimal(str(amount_paid or 0))
    if paid <= 0:
        return "Unpaid"
    if paid >= total:
        return "Paid"
    return "Partially Paid"


def amount_paid(db: Session, order_id: int) -> Decimal:
    value = db.execute(select(func.coalesce(func.sum(Payment.amount), 0)).where(Payment.order_id == order_id)).scalar()
    return Decimal(str(value))


def summarize(db: Session, order: Order) -> dict:
    paid = amount_paid(db, order.id)
    total = Decimal(str(order.total or 0))
    return {
        "amount_paid": float(paid),
        "balance": float(max(total - paid, Decimal(0))),
        "payment_status": payment_state(total, paid),
    }


def record_payment(db: Session, order_id: int, amount: Decimal, method: str, reference: str | None, user: User) -> dict:
    order = db.get(Order, order_id)
    if order is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Order not found")
    if order.status == "Cancelled":
        raise HTTPException(status.HTTP_409_CONFLICT, "Cannot record a payment on a cancelled order")
    payment = Payment(order_id=order_id, amount=amount, method=method, reference=reference, recorded_by=user.id)
    db.add(payment)
    db.commit()
    db.refresh(payment)
    return {"payment": payment, **summarize(db, order)}

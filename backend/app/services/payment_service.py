from decimal import Decimal
from typing import List, Optional

from fastapi import HTTPException
from sqlalchemy.orm import Session

from ..models import Customer, Order, Payment, User


def get_order_for_user(db: Session, order_id: int, user: User) -> Order:
    """Return the order, or raise 404. Customers only see their own orders."""
    order = db.query(Order).filter(Order.id == order_id).first()
    if order is None:
        raise HTTPException(status_code=404, detail="Order not found")
    if user.role == "customer":
        owner = db.query(Customer).filter(Customer.id == order.customer_id).first()
        if owner is None or owner.user_id != user.id:
            raise HTTPException(status_code=404, detail="Order not found")
    return order


def list_payments(db: Session, order_id: int) -> List[Payment]:
    return (
        db.query(Payment)
        .filter(Payment.order_id == order_id)
        .order_by(Payment.id.asc())
        .all()
    )


def payment_state_for(total: Decimal, paid: Decimal) -> str:
    if paid <= 0:
        return "unpaid"
    if paid >= total:
        return "paid"
    return "partial"


def summarize(order: Order, payments: List[Payment]) -> dict:
    total = Decimal(str(order.total or 0))
    paid = sum((Decimal(str(p.amount)) for p in payments), Decimal("0"))
    balance: Optional[Decimal] = max(total - paid, Decimal("0"))
    return {
        "order_id": order.id,
        "total": float(total),
        "paid_amount": float(paid),
        "balance": float(balance),
        "payment_state": payment_state_for(total, paid),
        "payments": payments,
    }

"""Order status rules (BR-16 to BR-19).

Allowed moves:
    Placed > Picked Up > In Process > Ready > Out for Delivery > Delivered   (forward only, no skipping)
    any open status > Cancelled                                              (staff or admin)
Delivered and Cancelled are terminal: any other change is rejected with 409.
"""

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.order import Order, OrderStatusHistory
from app.models.user import User

FORWARD_PATH = ["Placed", "Picked Up", "In Process", "Ready", "Out for Delivery", "Delivered"]
CANCELLED = "Cancelled"
ALL_STATUSES = [*FORWARD_PATH, CANCELLED]
TERMINAL = {"Delivered", CANCELLED}


def allowed_next(current: str) -> list[str]:
    """Statuses an order in `current` may move to."""
    if current in TERMINAL or current not in FORWARD_PATH:
        return []
    return [FORWARD_PATH[FORWARD_PATH.index(current) + 1], CANCELLED]


def add_history(db: Session, order_id: int, new_status: str, user: User | None, note: str | None = None) -> OrderStatusHistory:
    row = OrderStatusHistory(order_id=order_id, status=new_status, changed_by=user.id if user else None, note=note)
    db.add(row)
    return row


def get_order_or_404(db: Session, order_id: int) -> Order:
    order = db.get(Order, order_id)
    if order is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Order not found")
    return order


def change_status(db: Session, order_id: int, new_status: str, user: User, note: str | None = None) -> Order:
    order = get_order_or_404(db, order_id)
    if new_status not in allowed_next(order.status):
        raise HTTPException(
            status.HTTP_409_CONFLICT,
            f"Cannot change an order from {order.status} to {new_status}",
        )
    order.status = new_status
    add_history(db, order.id, new_status, user, (note or "").strip() or None)
    db.commit()
    db.refresh(order)
    return order


def history(db: Session, order_id: int) -> list[OrderStatusHistory]:
    get_order_or_404(db, order_id)
    return list(
        db.execute(
            select(OrderStatusHistory)
            .where(OrderStatusHistory.order_id == order_id)
            .order_by(OrderStatusHistory.changed_at, OrderStatusHistory.id)
        ).scalars()
    )

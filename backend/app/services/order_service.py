from decimal import Decimal

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models.order import Order, OrderStatusHistory
from app.models.user import User
from app.services.payment_service import payment_state

STAFF_ROLES = ("staff", "admin")
TERMINAL = ("Delivered", "Cancelled")


def _load_options():
    return (
        selectinload(Order.items),
        selectinload(Order.history),
        selectinload(Order.payments),
    )


def list_orders(db: Session, user: User) -> list[Order]:
    """BR-06: customers see only their own orders; staff/admin see all."""
    stmt = select(Order).options(*_load_options()).order_by(Order.id.desc())
    if user.role == "customer":
        stmt = stmt.where(Order.customer_id == user.id)
    elif user.role not in STAFF_ROLES:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Not allowed")
    return list(db.scalars(stmt))


def get_order(db: Session, user: User, order_id: int) -> Order:
    stmt = select(Order).options(*_load_options()).where(Order.id == order_id)
    order = db.scalars(stmt).first()
    if order is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Order not found")
    if user.role == "customer":
        if order.customer_id != user.id:
            raise HTTPException(status.HTTP_403_FORBIDDEN, "Not allowed")
    elif user.role not in STAFF_ROLES:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Not allowed")
    return order


def cancel_order(db: Session, user: User, order_id: int) -> Order:
    """BR-17/BR-18: customers cancel only while Placed; terminal states conflict."""
    order = get_order(db, user, order_id)
    if order.status in TERMINAL:
        raise HTTPException(status.HTTP_409_CONFLICT, f"Order is already {order.status}")
    if user.role == "customer" and order.status != "Placed":
        raise HTTPException(
            status.HTTP_409_CONFLICT, "Only orders that are still Placed can be cancelled"
        )
    order.status = "Cancelled"
    order.history.append(
        OrderStatusHistory(status="Cancelled", changed_by=user.id, note="Cancelled")
    )
    db.commit()
    db.refresh(order)
    return order


def to_summary(order: Order) -> dict:
    paid, state = payment_state(order)
    return {
        "id": order.id,
        "status": order.status,
        "pickup_date": order.pickup_date,
        "pickup_window": order.pickup_window,
        "delivery_date": order.delivery_date,
        "delivery_window": order.delivery_window,
        "total": order.total,
        "created_at": order.created_at,
        "payment_state": state,
    }


def to_detail(order: Order) -> dict:
    paid, _ = payment_state(order)
    data = to_summary(order)
    data.update(
        notes=order.notes,
        items=order.items,
        history=order.history,
        amount_paid=paid,
        balance=max(order.total - paid, Decimal("0")),
    )
    return data

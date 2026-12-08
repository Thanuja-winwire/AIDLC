from datetime import date
from decimal import ROUND_HALF_UP, Decimal

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models.order import DeliveryTask, Order, OrderItem, OrderStatusHistory
from app.models.service import Service
from app.models.user import User
from app.schemas.order import OrderCreate
from app.services.payment_service import payment_state

STAFF_ROLES = ("staff", "admin")
TERMINAL = ("Delivered", "Cancelled")

WINDOWS = ("Morning", "Afternoon", "Evening")
CENT = Decimal("0.01")


class OrderValidationError(Exception):
    """Raised for invalid order input; the router maps it to HTTP 400."""


def _money(value: Decimal) -> Decimal:
    return value.quantize(CENT, rounding=ROUND_HALF_UP)


def _validate_slots(data: OrderCreate, today: date) -> None:
    if data.pickup_window not in WINDOWS:
        raise OrderValidationError("Pickup window must be Morning, Afternoon or Evening")
    if data.delivery_window not in WINDOWS:
        raise OrderValidationError("Delivery window must be Morning, Afternoon or Evening")
    if data.pickup_date < today:
        raise OrderValidationError("Pickup date cannot be in the past")
    if data.delivery_date < today:
        raise OrderValidationError("Delivery date cannot be in the past")
    pickup = (data.pickup_date, WINDOWS.index(data.pickup_window))
    delivery = (data.delivery_date, WINDOWS.index(data.delivery_window))
    if delivery <= pickup:
        raise OrderValidationError("Delivery slot must be after the pickup slot")


def create_order(
    db: Session, customer: User, data: OrderCreate, today: date | None = None
) -> Order:
    """Create an order for `customer` (always the caller's own id)."""
    _validate_slots(data, today or date.today())
    if not data.items:
        raise OrderValidationError("An order needs at least one item")

    services = {
        s.id: s
        for s in db.scalars(
            select(Service).where(Service.id.in_({i.service_id for i in data.items}))
        )
    }

    order = Order(
        customer_id=customer.id,
        created_by=customer.id,
        status="Placed",
        pickup_date=data.pickup_date,
        pickup_window=data.pickup_window,
        delivery_date=data.delivery_date,
        delivery_window=data.delivery_window,
        total=Decimal("0.00"),
    )
    total = Decimal("0.00")
    for entry in data.items:
        service = services.get(entry.service_id)
        if service is None or not service.is_active:
            raise OrderValidationError(
                f"Service {entry.service_id} is unknown or not available"
            )
        if entry.quantity <= 0:
            raise OrderValidationError("Quantity must be greater than zero")
        if service.unit_type == "item" and entry.quantity != entry.quantity.to_integral_value():
            raise OrderValidationError(
                f"Quantity for {service.name} must be a whole number"
            )
        line_total = _money(service.price * entry.quantity)
        total += line_total
        order.items.append(
            OrderItem(
                service_id=service.id,
                service_name=service.name,
                quantity=entry.quantity,
                unit_price=service.price,
                line_total=line_total,
            )
        )
    order.total = _money(total)
    order.history.append(OrderStatusHistory(status="Placed", changed_by=customer.id))
    order.tasks.append(DeliveryTask(kind="pickup"))
    order.tasks.append(DeliveryTask(kind="delivery"))

    db.add(order)
    db.commit()
    db.refresh(order)
    return order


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

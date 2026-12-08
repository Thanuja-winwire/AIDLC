from datetime import date
from decimal import ROUND_HALF_UP, Decimal

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.order import DeliveryTask, Order, OrderItem, OrderStatusHistory
from app.models.service import Service
from app.models.user import User
from app.schemas.order import OrderCreate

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
    order.tasks.append(DeliveryTask(task_type="pickup"))
    order.tasks.append(DeliveryTask(task_type="delivery"))

    db.add(order)
    db.commit()
    db.refresh(order)
    return order

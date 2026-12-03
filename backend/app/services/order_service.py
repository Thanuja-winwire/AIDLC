from decimal import ROUND_HALF_UP, Decimal

from sqlalchemy.orm import Session

from ..models import Customer, Order, OrderItem, OrderStatusHistory, Service, User
from ..schemas import OrderCreate

TWO_PLACES = Decimal("0.01")


class OrderValidationError(Exception):
    """Raised when an order request breaks a business rule (maps to HTTP 400)."""


def _money(value: Decimal) -> Decimal:
    return Decimal(value).quantize(TWO_PLACES, rounding=ROUND_HALF_UP)


def create_order(db: Session, data: OrderCreate, actor: User) -> Order:
    if data.customer_id is None:
        raise OrderValidationError("customer_id is required")
    if not data.items:
        raise OrderValidationError("An order needs at least one item")

    customer = db.get(Customer, data.customer_id)
    if customer is None:
        raise OrderValidationError("Customer not found")

    order = Order(
        customer_id=customer.id,
        status="placed",
        payment_state="unpaid",
        pickup_date=data.pickup_date,
        pickup_slot_id=data.pickup_slot_id,
        delivery_date=data.delivery_date,
        delivery_slot_id=data.delivery_slot_id,
        created_by=actor.id,
    )

    total = Decimal("0.00")
    for line in data.items:
        service = db.get(Service, line.service_id)
        if service is None or not service.is_active:
            raise OrderValidationError(f"Service {line.service_id} is unknown or inactive")
        unit_price = _money(service.price)
        quantity = Decimal(line.quantity)
        line_total = _money(unit_price * quantity)
        total += line_total
        order.items.append(
            OrderItem(
                service_id=service.id,
                service_name=service.name,
                unit_price=unit_price,
                quantity=quantity,
                line_total=line_total,
            )
        )

    order.total = _money(total)
    order.history.append(
        OrderStatusHistory(status="placed", changed_by=actor.id, note="Order created")
    )
    db.add(order)
    db.commit()
    db.refresh(order)
    return order

"""Staff-side registration and order creation (BR-01, BR-02, BR-10 to BR-14, BR-19, BR-20)."""

from datetime import date
from decimal import Decimal

from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.security import hash_password
from app.models.order import DeliveryTask, Order, OrderItem
from app.models.service import Service
from app.models.user import User
from app.services.order_schedule import validate_slots
from app.services.order_status import add_history

MIN_PASSWORD_LENGTH = 8


def register_customer(
    db: Session, name: str, email: str, password: str, phone: str | None = None, address: str | None = None
) -> User:
    """Create a customer account. Email must be unique (409) and the password 8+ characters (400)."""
    email = email.strip().lower()
    if not name.strip():
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Name is required")
    if "@" not in email:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "A valid email is required")
    if len(password) < MIN_PASSWORD_LENGTH:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, f"Password must be at least {MIN_PASSWORD_LENGTH} characters")
    if db.execute(select(User.id).where(func.lower(User.email) == email)).first():
        raise HTTPException(status.HTTP_409_CONFLICT, "An account with this email already exists")
    user = User(
        name=name.strip(),
        email=email,
        password_hash=hash_password(password),
        phone=phone,
        address=address,
        role="customer",
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def list_customers(db: Session, search: str | None = None) -> list[User]:
    query = select(User).where(User.role == "customer", User.is_active.is_(True))
    if search and search.strip():
        like = f"%{search.strip().lower()}%"
        query = query.where(func.lower(User.name).like(like) | func.lower(User.email).like(like))
    return list(db.execute(query.order_by(User.name, User.id).limit(50)).scalars())


def create_order_for_customer(
    db: Session,
    staff: User,
    customer_id: int,
    items: list[tuple[int, int]],
    pickup_date: date,
    pickup_window: str,
    delivery_date: date,
    delivery_window: str,
    notes: str | None = None,
) -> Order:
    """Create an order for a customer. `items` is a list of (service_id, quantity)."""
    customer = db.get(User, customer_id)
    if customer is None or customer.role != "customer" or not customer.is_active:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Customer not found")
    if not items:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "An order needs at least one item")
    validate_slots(pickup_date, pickup_window, delivery_date, delivery_window)

    # Merge repeated services so one row per service is stored.
    quantities: dict[int, int] = {}
    for service_id, quantity in items:
        if quantity < 1:
            raise HTTPException(status.HTTP_400_BAD_REQUEST, "Quantity must be at least 1")
        quantities[service_id] = quantities.get(service_id, 0) + quantity

    order = Order(
        customer_id=customer.id,
        status="Placed",
        pickup_date=pickup_date,
        pickup_window=pickup_window,
        delivery_date=delivery_date,
        delivery_window=delivery_window,
        notes=(notes or "").strip() or None,
        created_by=staff.id,
    )
    total = Decimal("0")
    for service_id, quantity in quantities.items():
        service = db.get(Service, service_id)
        if service is None or not service.active:
            raise HTTPException(status.HTTP_400_BAD_REQUEST, f"Service {service_id} is not available")
        order.items.append(
            OrderItem(
                service_id=service.id,
                service_name=service.name,
                quantity=quantity,
                unit_price=service.price,
                line_total=Decimal(service.price) * quantity,
            )
        )
        total += Decimal(service.price) * quantity
    order.total = total

    db.add(order)
    db.flush()
    add_history(db, order.id, "Placed", staff, "Order created by staff")
    db.add_all([DeliveryTask(order_id=order.id, kind="pickup"), DeliveryTask(order_id=order.id, kind="delivery")])
    db.commit()
    db.refresh(order)
    return order

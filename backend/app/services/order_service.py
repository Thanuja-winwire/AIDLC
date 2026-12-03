from decimal import Decimal
from typing import Optional

from fastapi import HTTPException
from sqlalchemy.orm import Session

from ..models import Customer, Order, OrderItem, OrderStatusHistory, Service, User
from ..schemas import OrderCreate

TWO_PLACES = Decimal("0.01")


def _customer_for(db: Session, user: User, customer_id: Optional[int]) -> Customer:
    if user.role == "customer":
        # Customers always order for themselves; any customer_id is ignored.
        customer = db.query(Customer).filter(Customer.user_id == user.id).first()
        if customer is None:
            customer = Customer(
                user_id=user.id, name=user.name, email=user.email, phone=user.phone
            )
            db.add(customer)
            db.flush()
        return customer
    if customer_id is None:
        raise HTTPException(status_code=400, detail="customer_id is required")
    customer = db.get(Customer, customer_id)
    if customer is None:
        raise HTTPException(status_code=404, detail="Customer not found")
    return customer


def create_order(db: Session, user: User, payload: OrderCreate) -> Order:
    if not payload.items:
        raise HTTPException(status_code=400, detail="Cart is empty")

    # Merge duplicate lines for the same service.
    quantities = {}
    for line in payload.items:
        quantities[line.service_id] = quantities.get(line.service_id, Decimal(0)) + Decimal(
            str(line.quantity)
        )

    services = {
        s.id: s
        for s in db.query(Service).filter(Service.id.in_(list(quantities))).all()
    }
    for service_id in quantities:
        service = services.get(service_id)
        if service is None or not service.is_active:
            raise HTTPException(status_code=400, detail="Service is not available")

    customer = _customer_for(db, user, payload.customer_id)

    order = Order(
        customer_id=customer.id,
        status="placed",
        payment_state="unpaid",
        pickup_date=payload.pickup_date,
        pickup_slot_id=payload.pickup_slot_id,
        delivery_date=payload.delivery_date,
        delivery_slot_id=payload.delivery_slot_id,
        created_by=user.id,
    )
    db.add(order)
    db.flush()

    total = Decimal(0)
    for service_id, qty in quantities.items():
        service = services[service_id]
        unit_price = Decimal(str(service.price))
        line_total = (unit_price * qty).quantize(TWO_PLACES)
        total += line_total
        db.add(
            OrderItem(
                order_id=order.id,
                service_id=service.id,
                service_name=service.name,
                unit_price=unit_price,
                quantity=qty,
                line_total=line_total,
            )
        )
    order.total = total
    db.add(
        OrderStatusHistory(
            order_id=order.id, status="placed", changed_by=user.id, note="Order placed"
        )
    )
    db.commit()
    db.refresh(order)
    return order

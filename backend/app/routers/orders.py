from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, ConfigDict
from sqlalchemy.orm import Session, joinedload

from ..database import get_db
from ..models import Customer, Order, User
from ..schemas import OrderListItem
from ..security import require_roles
from ..services.order_service import validate_schedule

router = APIRouter(prefix="/api/orders", tags=["orders"])


class OrderScheduleIn(BaseModel):
    customer_id: Optional[int] = None  # staff/admin only; customers use their own profile
    pickup_date: str
    pickup_slot_id: int
    delivery_date: str
    delivery_slot_id: int


class OrderScheduleOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    customer_id: int
    status: str
    pickup_date: Optional[str] = None
    pickup_slot_id: Optional[int] = None
    delivery_date: Optional[str] = None
    delivery_slot_id: Optional[int] = None


def _partner_name(order: Order) -> Optional[str]:
    # Latest task that has a partner assigned wins.
    for task in sorted(order.tasks, key=lambda t: t.id, reverse=True):
        if task.partner is not None:
            return task.partner.name
    return None


def _to_item(order: Order) -> OrderListItem:
    return OrderListItem(
        id=order.id,
        customer_id=order.customer_id,
        customer_name=order.customer.name if order.customer else "",
        status=order.status,
        total=float(order.total or 0),
        payment_state=order.payment_state,
        assigned_partner_name=_partner_name(order),
        pickup_date=order.pickup_date,
        delivery_date=order.delivery_date,
        created_at=order.created_at,
    )


@router.get("", response_model=List[OrderListItem])
def list_orders(
    status: Optional[str] = None,
    user: User = Depends(require_roles("admin", "staff", "customer")),
    db: Session = Depends(get_db),
):
    query = db.query(Order).options(joinedload(Order.customer), joinedload(Order.tasks))
    if user.role == "customer":
        query = query.join(Customer, Order.customer_id == Customer.id).filter(
            Customer.user_id == user.id
        )
    if status:
        query = query.filter(Order.status == status)
    orders = query.order_by(Order.id.desc()).all()
    return [_to_item(o) for o in orders]


@router.post("", response_model=OrderScheduleOut, status_code=201)
def create_order_schedule(
    payload: OrderScheduleIn,
    user: User = Depends(require_roles("admin", "staff", "customer")),
    db: Session = Depends(get_db),
):
    """Validate and store the chosen pickup/delivery schedule on a new order.

    Items and totals are owned by the order-creation story; only the schedule is saved here.
    """
    validate_schedule(
        db,
        payload.pickup_date,
        payload.pickup_slot_id,
        payload.delivery_date,
        payload.delivery_slot_id,
    )
    if user.role == "customer":
        customer = db.query(Customer).filter(Customer.user_id == user.id).first()
    else:
        customer = db.get(Customer, payload.customer_id) if payload.customer_id else None
    if customer is None:
        raise HTTPException(status_code=400, detail="Customer not found")
    order = Order(
        customer_id=customer.id,
        pickup_date=payload.pickup_date,
        pickup_slot_id=payload.pickup_slot_id,
        delivery_date=payload.delivery_date,
        delivery_slot_id=payload.delivery_slot_id,
        created_by=user.id,
    )
    db.add(order)
    db.commit()
    db.refresh(order)
    return order

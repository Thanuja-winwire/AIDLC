from typing import List, Optional

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session, joinedload

from ..database import get_db
from ..models import Customer, Order, OrderItem, Service, User
from ..schemas import ActiveService, OrderCreate, OrderCreated, OrderItemOut, OrderListItem
from ..security import require_roles
from ..services import order_service

router = APIRouter(prefix="/api/orders", tags=["orders"])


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


@router.get("/services", response_model=List[ActiveService])
def orderable_services(
    user: User = Depends(require_roles("admin", "staff", "customer")),
    db: Session = Depends(get_db),
):
    """Active services a customer can put in an order."""
    return (
        db.query(Service).filter(Service.is_active.is_(True)).order_by(Service.name).all()
    )


@router.post("", response_model=OrderCreated, status_code=201)
def create_order(
    payload: OrderCreate,
    user: User = Depends(require_roles("admin", "staff", "customer")),
    db: Session = Depends(get_db),
):
    order = order_service.create_order(db, user, payload)
    items = db.query(OrderItem).filter(OrderItem.order_id == order.id).all()
    return OrderCreated(
        id=order.id,
        customer_id=order.customer_id,
        status=order.status,
        total=float(order.total),
        payment_state=order.payment_state,
        items=[OrderItemOut.model_validate(i) for i in items],
    )

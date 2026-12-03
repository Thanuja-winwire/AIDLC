from typing import List, Optional

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session, joinedload

from ..database import get_db
from ..models import Customer, Order, User
from ..schemas import OrderListItem
from ..security import require_roles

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

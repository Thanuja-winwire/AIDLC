from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Customer, Order, User
from ..schemas import HistoryOut, OrderOut, StatusChange
from ..security import get_current_user, require_roles
from ..services import status_service

router = APIRouter(prefix="/orders", tags=["orders"])


def _to_out(order: Order) -> OrderOut:
    return OrderOut(
        id=order.id,
        customer_id=order.customer_id,
        customer_name=order.customer.name if order.customer else None,
        status=order.status,
        total=float(order.total or 0),
        payment_state=order.payment_state,
        pickup_date=order.pickup_date,
        delivery_date=order.delivery_date,
        created_at=order.created_at,
        history=[
            HistoryOut(
                status=h.status,
                changed_by_name=h.user.name if h.user else None,
                note=h.note,
                changed_at=h.changed_at,
            )
            for h in order.history
        ],
    )


@router.get("/{order_id}", response_model=OrderOut)
def get_order(
    order_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)
):
    order = db.get(Order, order_id)
    if order is None:
        raise HTTPException(status_code=404, detail="Order not found")
    if user.role == "delivery_partner":
        raise HTTPException(status_code=403, detail="Insufficient permissions")
    if user.role == "customer":
        own = db.query(Customer).filter(Customer.user_id == user.id).first()
        if own is None or own.id != order.customer_id:
            raise HTTPException(status_code=404, detail="Order not found")
    return _to_out(order)


@router.post("/{order_id}/status", response_model=OrderOut)
def update_status(
    order_id: int,
    body: StatusChange,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles("staff", "admin")),
):
    order = db.get(Order, order_id)
    if order is None:
        raise HTTPException(status_code=404, detail="Order not found")
    try:
        status_service.change_status(db, user, order, body.status, body.note)
    except status_service.InvalidTransition as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    return _to_out(order)

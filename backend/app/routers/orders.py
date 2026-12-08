from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import get_current_user
from app.models.user import User
from app.schemas.order import OrderDetailOut, OrderSummaryOut, PaymentSummaryOut
from app.services import order_service, payment_service

router = APIRouter(prefix="/orders", tags=["orders"])


@router.get("", response_model=list[OrderSummaryOut])
def list_orders(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return [order_service.to_summary(o) for o in order_service.list_orders(db, user)]


@router.get("/{order_id}", response_model=OrderDetailOut)
def get_order(
    order_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)
):
    return order_service.to_detail(order_service.get_order(db, user, order_id))


@router.post("/{order_id}/cancel", response_model=OrderDetailOut)
def cancel_order(
    order_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)
):
    return order_service.to_detail(order_service.cancel_order(db, user, order_id))


@router.get("/{order_id}/payments", response_model=PaymentSummaryOut)
def order_payments(
    order_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)
):
    return payment_service.list_payments(order_service.get_order(db, user, order_id))

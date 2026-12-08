from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.deps import get_db, require_role
from app.models.user import User
from app.schemas.order import OrderCreate, OrderOut
from app.services import order_service

router = APIRouter(prefix="/orders", tags=["orders"])


@router.post(
    "",
    response_model=OrderOut,
    status_code=status.HTTP_201_CREATED,
    summary="Place an order with pickup and delivery slots",
    responses={
        400: {"description": "Invalid slot, quantity, or inactive/unknown service"},
        401: {"description": "Not authenticated"},
        403: {"description": "Only customers can place orders"},
    },
)
def create_order(
    payload: OrderCreate,
    db: Session = Depends(get_db),
    user: User = Depends(require_role("customer")),
):
    try:
        return order_service.create_order(db, user, payload)
    except order_service.OrderValidationError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc))

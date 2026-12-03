from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import User
from ..schemas import OrderCreate, OrderOut
from ..security import require_roles
from ..services.order_service import OrderValidationError, create_order

router = APIRouter(prefix="/api/orders", tags=["orders"])


@router.post("", response_model=OrderOut, status_code=status.HTTP_201_CREATED)
def create_order_endpoint(
    payload: OrderCreate,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles("staff", "admin")),
):
    try:
        return create_order(db, payload, user)
    except OrderValidationError as exc:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, str(exc))

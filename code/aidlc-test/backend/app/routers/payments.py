from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import require_roles
from app.models.user import User
from app.schemas.payment import PaymentCreate, PaymentResult
from app.services import payment_service

router = APIRouter(prefix="/orders", tags=["payments"])


@router.post(
    "/{order_id}/payments",
    response_model=PaymentResult,
    status_code=status.HTTP_201_CREATED,
    summary="Record a payment on an order",
    description=(
        "Staff/admin record a cash, UPI or card payment. The amount must be greater than 0. "
        "Returns the payment and the order's derived payment status (Unpaid, Partially Paid, Paid). "
        "Overpayment is allowed. Cancelled orders return 409."
    ),
)
def record_payment(
    order_id: int,
    body: PaymentCreate,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles("staff", "admin")),
):
    return payment_service.record_payment(db, order_id, body.amount, body.method, body.reference, user)

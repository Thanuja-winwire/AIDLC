from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import require_role
from app.models.user import User
from app.schemas.feedback import FeedbackCreate, FeedbackOut
from app.services import feedback_service

router = APIRouter(tags=["feedback"])


@router.post(
    "/orders/{order_id}/feedback",
    response_model=FeedbackOut,
    status_code=status.HTTP_201_CREATED,
    summary="Submit feedback (rating 1-5, optional comment) on your delivered order",
    responses={
        404: {"description": "Order not found or not yours"},
        409: {"description": "Order not delivered, or feedback already submitted"},
        422: {"description": "Rating outside 1-5"},
    },
)
def submit_order_feedback(
    order_id: int,
    body: FeedbackCreate,
    user: User = Depends(require_role("customer")),
    db: Session = Depends(get_db),
):
    return feedback_service.submit_feedback(db, user, order_id, body)

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Customer, Feedback, Order, User
from ..schemas import FeedbackCreate, FeedbackOut
from ..security import require_roles

router = APIRouter(prefix="/api/feedback", tags=["feedback"])


@router.post("", response_model=FeedbackOut, status_code=status.HTTP_201_CREATED)
def submit_feedback(
    payload: FeedbackCreate,
    user: User = Depends(require_roles("customer")),
    db: Session = Depends(get_db),
):
    if not 1 <= payload.rating <= 5:
        raise HTTPException(status_code=400, detail="Rating must be between 1 and 5")

    order = (
        db.query(Order)
        .join(Customer, Order.customer_id == Customer.id)
        .filter(Order.id == payload.order_id, Customer.user_id == user.id)
        .first()
    )
    if order is None:
        raise HTTPException(status_code=404, detail="Order not found")
    if order.status != "delivered":
        raise HTTPException(
            status_code=400, detail="Feedback can only be given for delivered orders"
        )
    if db.query(Feedback).filter(Feedback.order_id == order.id).first() is not None:
        raise HTTPException(status_code=409, detail="Feedback already submitted for this order")

    comment = (payload.comment or "").strip() or None
    feedback = Feedback(
        order_id=order.id,
        customer_id=order.customer_id,
        rating=payload.rating,
        comment=comment,
    )
    db.add(feedback)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="Feedback already submitted for this order")
    db.refresh(feedback)
    return feedback

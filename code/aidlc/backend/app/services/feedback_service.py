from fastapi import HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.models.feedback import Feedback
from app.models.order import Order
from app.models.user import User
from app.schemas.dashboard import FeedbackItem
from app.schemas.feedback import FeedbackCreate


def list_feedback(db: Session) -> list[FeedbackItem]:
    rows = db.query(Feedback).order_by(Feedback.created_at.desc(), Feedback.id.desc()).all()
    return [
        FeedbackItem(
            id=f.id,
            order_id=f.order_id,
            order_reference=f"#{f.order_id}",
            rating=f.rating,
            comment=f.comment,
            created_at=f.created_at,
        )
        for f in rows
    ]


def submit_feedback(db: Session, customer: User, order_id: int, data: FeedbackCreate) -> Feedback:
    """Save one rating/comment for the customer's own delivered order.

    404 if the order is missing or belongs to someone else (existence is not leaked),
    409 if the order is not Delivered or already has feedback.
    """
    order = db.get(Order, order_id)
    if order is None or order.customer_id != customer.id:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Order not found")
    if order.status != "Delivered":
        raise HTTPException(status.HTTP_409_CONFLICT, "Feedback can only be left on delivered orders")
    if order.feedback is not None:
        raise HTTPException(status.HTTP_409_CONFLICT, "Feedback has already been submitted for this order")

    feedback = Feedback(
        order_id=order.id,
        customer_id=customer.id,
        rating=data.rating,
        comment=(data.comment or "").strip() or None,
    )
    db.add(feedback)
    try:
        db.commit()
    except IntegrityError:  # concurrent duplicate submission (unique order_id)
        db.rollback()
        raise HTTPException(status.HTTP_409_CONFLICT, "Feedback has already been submitted for this order")
    return feedback

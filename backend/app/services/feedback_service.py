from sqlalchemy.orm import Session

from app.models.feedback import Feedback
from app.schemas.dashboard import FeedbackItem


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

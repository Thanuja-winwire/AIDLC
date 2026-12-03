from typing import List

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session, joinedload

from ..database import get_db
from ..models import Feedback, User
from ..schemas import FeedbackOut
from ..security import require_roles

router = APIRouter(prefix="/api/feedback", tags=["feedback"])


@router.get("", response_model=List[FeedbackOut])
def list_feedback(
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("staff", "admin")),
):
    rows = (
        db.query(Feedback)
        .options(joinedload(Feedback.customer))
        .order_by(Feedback.id.desc())
        .all()
    )
    return [
        FeedbackOut(
            id=f.id,
            order_id=f.order_id,
            customer_name=f.customer.name if f.customer else "Unknown",
            rating=f.rating,
            comment=f.comment,
            created_at=f.created_at,
        )
        for f in rows
    ]

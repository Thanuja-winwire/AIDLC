from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import require_role
from app.schemas.dashboard import FeedbackItem
from app.services import feedback_service

router = APIRouter(tags=["feedback"])


@router.get("/feedback", response_model=list[FeedbackItem])
def list_feedback(db: Session = Depends(get_db), _=Depends(require_role("admin", "staff"))):
    return feedback_service.list_feedback(db)

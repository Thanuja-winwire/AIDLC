from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.assessments import service
from app.assessments.schemas import AssessmentIn, AssessmentOut
from app.core.database import get_db
from app.core.deps import require_role
from app.models import User

router = APIRouter(prefix="/instructor/courses", tags=["assessments"])


@router.get("/{course_id}/assessment", response_model=AssessmentOut)
def get_assessment(
    course_id: int,
    user: User = Depends(require_role("instructor")),
    db: Session = Depends(get_db),
):
    return service.get_assessment(db, user, course_id)


@router.put("/{course_id}/assessment", response_model=AssessmentOut)
def save_assessment(
    course_id: int,
    body: AssessmentIn,
    user: User = Depends(require_role("instructor")),
    db: Session = Depends(get_db),
):
    return service.save_assessment(db, user, course_id, body)

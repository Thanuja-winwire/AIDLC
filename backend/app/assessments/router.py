from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.assessments import service
from app.assessments.schemas import AttemptIn, AttemptOut, AttemptSummary, QuizOut
from app.core.database import get_db
from app.core.deps import get_current_user
from app.models import User

router = APIRouter(prefix="/courses", tags=["assessments"])


@router.get("/{course_id}/quiz", response_model=QuizOut)
def get_quiz(course_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return service.get_quiz(db, user, course_id)


@router.post("/{course_id}/attempts", response_model=AttemptOut, status_code=201)
def submit_attempt(
    course_id: int,
    body: AttemptIn,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return service.submit_attempt(db, user, course_id, body.answers)


@router.get("/{course_id}/attempts/summary", response_model=AttemptSummary)
def attempts_summary(
    course_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    return service.get_summary(db, user, course_id)

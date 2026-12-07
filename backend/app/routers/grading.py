from datetime import datetime

from fastapi import APIRouter, Depends
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import get_current_user, require_roles
from app.models import User
from app.services import grading_service

router = APIRouter(prefix="/api", tags=["grading"])


class GradeIn(BaseModel):
    score: int = Field(ge=0, le=100)
    feedback: str = Field(default="", max_length=5000)


class SubmissionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    assignment_id: int
    student_id: int
    student_name: str | None = None
    text: str | None = None
    filename: str | None = None
    submitted_at: datetime | None = None
    score: int | None = None
    feedback: str | None = None
    graded_at: datetime | None = None


@router.get("/assignments/{assignment_id}/submissions", response_model=list[SubmissionOut])
def list_submissions(
    assignment_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles("admin", "instructor")),
):
    return grading_service.list_submissions(db, user, assignment_id)


@router.patch("/submissions/{submission_id}/grade", response_model=SubmissionOut)
def grade_submission(
    submission_id: int,
    body: GradeIn,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles("admin", "instructor")),
):
    sub = grading_service.grade_submission(db, user, submission_id, body.score, body.feedback)
    return grading_service.to_dict(sub)


@router.get("/submissions/{submission_id}", response_model=SubmissionOut)
def get_submission(
    submission_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    sub = grading_service.get_submission_for_user(db, user, submission_id)
    return grading_service.to_dict(sub)

from fastapi import APIRouter, Depends, Response
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import require_role
from app.enrollment import service
from app.enrollment.schemas import (
    CompleteOut,
    EnrollmentOut,
    EnrollRequest,
    LearnCourseOut,
    MyCourseOut,
)
from app.models import User

router = APIRouter(tags=["enrollments"])


@router.post("/enrollments", response_model=EnrollmentOut, status_code=201)
def enroll(
    body: EnrollRequest,
    user: User = Depends(require_role("learner")),
    db: Session = Depends(get_db),
):
    return service.enroll(db, user, body.course_id)


@router.get("/enrollments/me", response_model=list[MyCourseOut])
def my_courses(
    user: User = Depends(require_role("learner")),
    db: Session = Depends(get_db),
):
    return service.list_my_courses(db, user)


@router.delete("/enrollments/{course_id}", status_code=204)
def unenroll(
    course_id: int,
    user: User = Depends(require_role("learner")),
    db: Session = Depends(get_db),
):
    service.unenroll(db, user, course_id)
    return Response(status_code=204)


@router.get("/learn/courses/{course_id}", response_model=LearnCourseOut)
def learn_course(
    course_id: int,
    user: User = Depends(require_role("learner")),
    db: Session = Depends(get_db),
):
    return service.get_learn_course(db, user, course_id)


@router.post("/lessons/{lesson_id}/complete", response_model=CompleteOut)
def complete_lesson(
    lesson_id: int,
    user: User = Depends(require_role("learner")),
    db: Session = Depends(get_db),
):
    return service.complete_lesson(db, user, lesson_id)

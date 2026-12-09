from fastapi import APIRouter, Depends, Response
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import require_role
from app.instructor import service
from app.instructor.schemas import (
    CourseDetail,
    CourseIn,
    CourseSummary,
    LessonIn,
    LessonOrder,
    LessonOut,
)
from app.models import User

router = APIRouter(prefix="/instructor", tags=["instructor"])

Instructor = Depends(require_role("instructor"))


@router.get("/courses", response_model=list[CourseSummary])
def list_courses(user: User = Instructor, db: Session = Depends(get_db)):
    return service.list_courses(db, user)


@router.post("/courses", response_model=CourseDetail, status_code=201)
def create_course(body: CourseIn, user: User = Instructor, db: Session = Depends(get_db)):
    return service.create_course(db, user, body)


@router.get("/courses/{course_id}", response_model=CourseDetail)
def get_course(course_id: int, user: User = Instructor, db: Session = Depends(get_db)):
    return service.get_course(db, user, course_id)


@router.put("/courses/{course_id}", response_model=CourseDetail)
def update_course(
    course_id: int, body: CourseIn, user: User = Instructor, db: Session = Depends(get_db)
):
    return service.update_course(db, user, course_id, body)


@router.delete("/courses/{course_id}", status_code=204)
def delete_course(course_id: int, user: User = Instructor, db: Session = Depends(get_db)):
    service.delete_course(db, user, course_id)
    return Response(status_code=204)


@router.post("/courses/{course_id}/publish", response_model=CourseDetail)
def publish_course(course_id: int, user: User = Instructor, db: Session = Depends(get_db)):
    return service.publish_course(db, user, course_id)


@router.post("/courses/{course_id}/lessons", response_model=LessonOut, status_code=201)
def add_lesson(
    course_id: int, body: LessonIn, user: User = Instructor, db: Session = Depends(get_db)
):
    return service.add_lesson(db, user, course_id, body)


@router.put("/courses/{course_id}/lessons/order", response_model=CourseDetail)
def reorder_lessons(
    course_id: int, body: LessonOrder, user: User = Instructor, db: Session = Depends(get_db)
):
    return service.reorder_lessons(db, user, course_id, body.lesson_ids)


@router.put("/lessons/{lesson_id}", response_model=LessonOut)
def update_lesson(
    lesson_id: int, body: LessonIn, user: User = Instructor, db: Session = Depends(get_db)
):
    return service.update_lesson(db, user, lesson_id, body)


@router.delete("/lessons/{lesson_id}", status_code=204)
def delete_lesson(lesson_id: int, user: User = Instructor, db: Session = Depends(get_db)):
    service.delete_lesson(db, user, lesson_id)
    return Response(status_code=204)

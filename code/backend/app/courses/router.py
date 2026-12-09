from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import get_current_user
from app.courses import service
from app.courses.schemas import CourseDetail, CourseSummary

router = APIRouter(prefix="/courses", tags=["courses"], dependencies=[Depends(get_current_user)])


@router.get("", response_model=list[CourseSummary])
def list_courses(q: str | None = Query(default=None, max_length=100), db: Session = Depends(get_db)):
    return service.list_published(db, q)


@router.get("/{course_id}", response_model=CourseDetail)
def get_course(course_id: int, db: Session = Depends(get_db)):
    return service.get_published(db, course_id)

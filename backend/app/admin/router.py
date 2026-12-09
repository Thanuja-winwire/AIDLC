from fastapi import APIRouter, Depends, Query, Response
from sqlalchemy.orm import Session

from app.admin import service
from app.admin.schemas import (
    AdminCourse,
    AdminUser,
    CourseUpdate,
    Totals,
    UserCreate,
    UserUpdate,
)
from app.core.database import get_db
from app.core.deps import require_role
from app.models import User

router = APIRouter(prefix="/admin", tags=["admin"], dependencies=[Depends(require_role("admin"))])


@router.get("/totals", response_model=Totals)
def get_totals(db: Session = Depends(get_db)):
    return service.totals(db)


@router.get("/users", response_model=list[AdminUser])
def list_users(q: str | None = Query(default=None, max_length=100), db: Session = Depends(get_db)):
    return service.search_users(db, q)


@router.post("/users", response_model=AdminUser, status_code=201)
def create_user(body: UserCreate, db: Session = Depends(get_db)):
    return service.create_user(db, body)


@router.patch("/users/{user_id}", response_model=AdminUser)
def update_user(
    user_id: int,
    body: UserUpdate,
    db: Session = Depends(get_db),
    actor: User = Depends(require_role("admin")),
):
    return service.update_user(db, actor, user_id, body)


@router.get("/courses", response_model=list[AdminCourse])
def list_courses(db: Session = Depends(get_db)):
    return service.list_courses(db)


@router.patch("/courses/{course_id}", response_model=AdminCourse)
def update_course(course_id: int, body: CourseUpdate, db: Session = Depends(get_db)):
    return service.update_course(db, course_id, body)


@router.delete("/courses/{course_id}", status_code=204)
def delete_course(course_id: int, db: Session = Depends(get_db)):
    service.delete_course(db, course_id)
    return Response(status_code=204)

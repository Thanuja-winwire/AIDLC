"""Departments (BR-16, BR-17)."""

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.errors import AppError, not_found
from app.models import Department, User
from app.schemas import NameIn


def list_departments(db: Session) -> list[Department]:
    return list(db.scalars(select(Department).order_by(Department.name_key)))


def create_department(db: Session, data: NameIn) -> Department:
    _check_name_free(db, data.name)
    department = Department(name=data.name)
    db.add(department)
    db.commit()
    return department


def rename_department(db: Session, department_id: int, data: NameIn) -> Department:
    department = _get(db, department_id)
    _check_name_free(db, data.name, own_id=department.id)
    department.name = data.name
    db.commit()
    return department


def delete_department(db: Session, department_id: int) -> None:
    department = _get(db, department_id)
    in_use = db.scalar(select(User.id).where(User.department_id == department.id).limit(1))
    if in_use is not None:
        raise AppError(409, "in_use", "This department still has employees.")
    db.delete(department)
    db.commit()


def _get(db: Session, department_id: int) -> Department:
    department = db.get(Department, department_id)
    if department is None:
        raise not_found("Department")
    return department


def _check_name_free(db: Session, name: str, own_id: int | None = None) -> None:
    existing = db.scalar(select(Department.id).where(Department.name_key == name.casefold()))
    if existing is not None and existing != own_id:
        raise AppError(409, "duplicate_name", "That name is already in use.")

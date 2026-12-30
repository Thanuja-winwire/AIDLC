"""Employee accounts (BR-08 to BR-15, BR-38, BR-39)."""

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.errors import AppError, not_found
from app.models import Department, JobRole, Role, User
from app.schemas import EmployeeCreate, EmployeeUpdate
from app.security import hash_password


def list_employees(db: Session) -> list[User]:
    return list(db.scalars(select(User).order_by(func.lower(User.full_name), User.id)))


def get_employee(db: Session, user_id: int) -> User:
    user = db.get(User, user_id)
    if user is None:
        raise not_found("Employee")
    return user


def create_employee(db: Session, data: EmployeeCreate) -> User:
    _check_email_free(db, data.email)
    if data.department_id is not None:
        _check_department(db, data.department_id)
    if data.manager_id is not None:
        _check_manager(db, data.manager_id)
    job_role = _get_job_role(db, data.job_role_id) if data.job_role_id is not None else None

    user = User(
        full_name=data.full_name,
        email=data.email,
        password_hash=hash_password(data.password),
        role=data.role,
        department_id=data.department_id,
        manager_id=data.manager_id,
        is_active=True,
    )
    if job_role is not None:
        user.set_job_role(job_role)
    db.add(user)
    db.commit()
    return user


def update_employee(db: Session, actor: User, user_id: int, data: EmployeeUpdate) -> User:
    user = get_employee(db, user_id)
    # Sending the current value is not a change.
    changes = {
        field: value
        for field, value in data.changes().items()
        if getattr(user, field) != value
    }
    role_changes = "role" in changes
    deactivating = changes.get("is_active") is False

    if actor.id == user.id:
        if role_changes:
            raise AppError(409, "cannot_change_own_role", "You cannot change your own role.")
        if deactivating:
            raise AppError(
                409, "cannot_deactivate_self", "You cannot deactivate your own account."
            )
    if user.role == Role.MANAGER and (role_changes or deactivating):
        _check_no_reports(db, user.id)

    if "email" in changes:
        _check_email_free(db, changes["email"])
    if changes.get("department_id") is not None:
        _check_department(db, changes["department_id"])
    if changes.get("manager_id") is not None:
        _check_manager(db, changes["manager_id"], employee_id=user.id)
    # Validated before anything is applied, so a rejected change alters nothing.
    new_job_role = None
    if changes.get("job_role_id") is not None:
        new_job_role = _get_job_role(db, changes["job_role_id"])

    job_role_changed = "job_role_id" in changes
    changes.pop("job_role_id", None)
    for field, value in changes.items():
        setattr(user, field, value)
    if job_role_changed:
        user.set_job_role(new_job_role)
    db.commit()
    return user


def _get_job_role(db: Session, job_role_id: int) -> JobRole:
    job_role = db.get(JobRole, job_role_id)
    if job_role is None:
        raise AppError(422, "unknown_job_role", "That job role does not exist.")
    return job_role


def _check_email_free(db: Session, email: str) -> None:
    if db.scalar(select(User.id).where(User.email == email.lower())) is not None:
        raise AppError(409, "duplicate_email", "That email address is already in use.")


def _check_department(db: Session, department_id: int) -> None:
    if db.get(Department, department_id) is None:
        raise AppError(422, "unknown_department", "That department does not exist.")


def _check_manager(db: Session, manager_id: int, employee_id: int | None = None) -> None:
    manager = db.get(User, manager_id)
    if (
        manager is None
        or manager.id == employee_id
        or not manager.is_active
        or manager.role != Role.MANAGER
    ):
        raise AppError(422, "invalid_manager", "Choose an active manager.")


def _check_no_reports(db: Session, manager_id: int) -> None:
    """All reports count, active or not (BR-12)."""
    if db.scalar(select(User.id).where(User.manager_id == manager_id).limit(1)) is not None:
        raise AppError(
            409,
            "has_direct_reports",
            "Move or unassign this manager's direct reports first.",
        )

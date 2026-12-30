"""Manager team scope and member review (BR-06)."""

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.errors import AppError
from app.models import User
from app.schemas import MemberOverview
from app.services import assignments, profiles


def list_direct_reports(db: Session, manager: User) -> list[User]:
    query = (
        select(User)
        .where(User.manager_id == manager.id, User.is_active.is_(True))
        .order_by(func.lower(User.full_name), User.id)
    )
    return list(db.scalars(query))


def get_report(db: Session, manager: User, employee_id: int) -> User:
    employee = db.get(User, employee_id)
    # One response for every miss, so ids outside the team reveal nothing.
    if employee is None or not employee.is_active or employee.manager_id != manager.id:
        raise AppError(403, "not_in_team", "That employee is not in your team.")
    return employee


def get_member_overview(db: Session, manager: User, employee_id: int) -> MemberOverview:
    employee = get_report(db, manager, employee_id)
    return MemberOverview.model_validate(
        {
            "employee": employee,
            "skills": profiles.list_user_skills(db, employee.id),
            "assignments": assignments.list_assignments(db, employee.id),
            "summary": assignments.summarize(db, employee.id),
        },
        from_attributes=True,
    )

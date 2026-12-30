"""Training assignments and progress (BR-27 to BR-32)."""

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.errors import AppError, not_found
from app.models import Assignment, Status, TrainingProgram, User, utc_now
from app.schemas import ProgressSummary


def list_assignments(db: Session, user_id: int) -> list[Assignment]:
    query = (
        select(Assignment)
        .where(Assignment.user_id == user_id)
        .order_by(Assignment.assigned_at.desc(), Assignment.id.desc())
    )
    return list(db.scalars(query))


def create_assignment(
    db: Session, actor: User, employee: User, program_id: int
) -> Assignment:
    """Assign a program. The caller has already checked the manager's team scope."""
    program = db.get(TrainingProgram, program_id)
    if program is None:
        raise not_found("Program")
    if not program.is_active:
        raise AppError(409, "program_inactive", "Inactive programs cannot be assigned.")
    existing = db.scalar(
        select(Assignment.id).where(
            Assignment.user_id == employee.id, Assignment.program_id == program.id
        )
    )
    if existing is not None:
        raise AppError(409, "already_assigned", "That program is already assigned.")

    now = utc_now()
    assignment = Assignment(
        user_id=employee.id,
        program_id=program.id,
        assigned_by_id=actor.id,
        status=Status.NOT_STARTED,
        assigned_at=now,
        updated_at=now,
    )
    db.add(assignment)
    db.commit()
    return assignment


def update_status(
    db: Session, actor: User, assignment_id: int, status: Status
) -> Assignment:
    assignment = db.get(Assignment, assignment_id)
    # Another user's assignment looks the same as a missing one (BR-05).
    if assignment is None or assignment.user_id != actor.id:
        raise not_found("Assignment")
    if assignment.status != status:
        assignment.status = status
        assignment.updated_at = utc_now()
        db.commit()
    return assignment


def summarize(db: Session, user_id: int) -> ProgressSummary:
    query = (
        select(Assignment.status, func.count())
        .where(Assignment.user_id == user_id)
        .group_by(Assignment.status)
    )
    counts = {status: count for status, count in db.execute(query)}
    return ProgressSummary(
        total=sum(counts.values()),
        not_started=counts.get(Status.NOT_STARTED, 0),
        in_progress=counts.get(Status.IN_PROGRESS, 0),
        completed=counts.get(Status.COMPLETED, 0),
    )

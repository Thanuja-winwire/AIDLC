"""Training programs (BR-16, BR-19 to BR-21)."""

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.errors import AppError, not_found
from app.models import Assignment, Skill, TrainingProgram
from app.schemas import ProgramCreate, ProgramUpdate


def list_programs(db: Session, include_inactive: bool) -> list[TrainingProgram]:
    query = select(TrainingProgram).order_by(TrainingProgram.title_key)
    if not include_inactive:
        query = query.where(TrainingProgram.is_active.is_(True))
    return list(db.scalars(query))


def create_program(db: Session, data: ProgramCreate) -> TrainingProgram:
    _check_title_free(db, data.title)
    program = TrainingProgram(
        title=data.title,
        description=data.description,
        is_active=True,
        skills=_load_skills(db, data.skill_ids),
    )
    db.add(program)
    db.commit()
    return program


def update_program(db: Session, program_id: int, data: ProgramUpdate) -> TrainingProgram:
    program = _get(db, program_id)
    changes = data.changes()
    if "title" in changes:
        _check_title_free(db, changes["title"], own_id=program.id)
    if "skill_ids" in changes:
        # The sent list replaces the whole set.
        program.skills = _load_skills(db, changes.pop("skill_ids"))
    for field, value in changes.items():
        setattr(program, field, value)
    db.commit()
    return program


def delete_program(db: Session, program_id: int) -> None:
    program = _get(db, program_id)
    assigned = db.scalar(
        select(Assignment.id).where(Assignment.program_id == program.id).limit(1)
    )
    if assigned is not None:
        raise AppError(
            409, "in_use", "This program has been assigned. Make it inactive instead."
        )
    db.delete(program)
    db.commit()


def _get(db: Session, program_id: int) -> TrainingProgram:
    program = db.get(TrainingProgram, program_id)
    if program is None:
        raise not_found("Program")
    return program


def _check_title_free(db: Session, title: str, own_id: int | None = None) -> None:
    existing = db.scalar(
        select(TrainingProgram.id).where(TrainingProgram.title_key == title.casefold())
    )
    if existing is not None and existing != own_id:
        raise AppError(409, "duplicate_name", "That title is already in use.")


def _load_skills(db: Session, skill_ids: list[int]) -> list[Skill]:
    wanted = set(skill_ids)
    skills = list(db.scalars(select(Skill).where(Skill.id.in_(wanted))))
    if len(skills) != len(wanted):
        raise AppError(422, "unknown_skill", "One of the linked skills does not exist.")
    return skills

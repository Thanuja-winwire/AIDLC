"""Skills catalog (BR-16, BR-18)."""

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.errors import AppError, not_found
from app.models import JobRoleSkill, Skill, UserSkill, program_skills
from app.schemas import NameIn


def list_skills(db: Session) -> list[Skill]:
    return list(db.scalars(select(Skill).order_by(Skill.name_key)))


def create_skill(db: Session, data: NameIn) -> Skill:
    _check_name_free(db, data.name)
    skill = Skill(name=data.name)
    db.add(skill)
    db.commit()
    return skill


def rename_skill(db: Session, skill_id: int, data: NameIn) -> Skill:
    skill = _get(db, skill_id)
    _check_name_free(db, data.name, own_id=skill.id)
    skill.name = data.name
    db.commit()
    return skill


def delete_skill(db: Session, skill_id: int) -> None:
    skill = _get(db, skill_id)
    on_profile = db.scalar(
        select(UserSkill.user_id).where(UserSkill.skill_id == skill.id).limit(1)
    )
    on_program = db.scalar(
        select(program_skills.c.program_id)
        .where(program_skills.c.skill_id == skill.id)
        .limit(1)
    )
    on_job_role = db.scalar(
        select(JobRoleSkill.job_role_id).where(JobRoleSkill.skill_id == skill.id).limit(1)
    )
    if on_profile is not None or on_program is not None or on_job_role is not None:
        raise AppError(
            409, "in_use", "This skill is used by a profile, a program or a job role."
        )
    db.delete(skill)
    db.commit()


def _get(db: Session, skill_id: int) -> Skill:
    skill = db.get(Skill, skill_id)
    if skill is None:
        raise not_found("Skill")
    return skill


def _check_name_free(db: Session, name: str, own_id: int | None = None) -> None:
    existing = db.scalar(select(Skill.id).where(Skill.name_key == name.casefold()))
    if existing is not None and existing != own_id:
        raise AppError(409, "duplicate_name", "That name is already in use.")

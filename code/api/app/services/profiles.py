"""Skill profiles (BR-22 to BR-25)."""

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.errors import AppError, not_found
from app.models import Level, Skill, User, UserSkill
from app.schemas import UserSkillCreate


def list_user_skills(db: Session, user_id: int) -> list[UserSkill]:
    query = (
        select(UserSkill)
        .join(UserSkill.skill)
        .where(UserSkill.user_id == user_id)
        .order_by(Skill.name_key)
    )
    return list(db.scalars(query))


def add_skill(db: Session, actor: User, data: UserSkillCreate) -> UserSkill:
    if db.get(Skill, data.skill_id) is None:
        raise AppError(422, "unknown_skill", "That skill is not in the catalog.")
    if db.get(UserSkill, (actor.id, data.skill_id)) is not None:
        raise AppError(409, "duplicate_skill", "That skill is already on your profile.")
    entry = UserSkill(user_id=actor.id, skill_id=data.skill_id, level=data.level)
    db.add(entry)
    db.commit()
    return entry


def change_level(db: Session, actor: User, skill_id: int, level: Level) -> UserSkill:
    entry = _get_own(db, actor, skill_id)
    entry.level = level
    db.commit()
    return entry


def remove_skill(db: Session, actor: User, skill_id: int) -> None:
    db.delete(_get_own(db, actor, skill_id))
    db.commit()


def _get_own(db: Session, actor: User, skill_id: int) -> UserSkill:
    entry = db.get(UserSkill, (actor.id, skill_id))
    if entry is None:
        raise not_found("Skill on your profile")
    return entry

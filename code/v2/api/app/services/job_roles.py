"""Job roles and their required skills (BR-16, BR-35 to BR-37)."""

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.errors import AppError, not_found
from app.models import JobRole, JobRoleSkill, Skill
from app.schemas import JobRoleCreate, JobRoleUpdate, RequiredSkillIn


def list_job_roles(db: Session) -> list[JobRole]:
    return list(db.scalars(select(JobRole).order_by(JobRole.name_key)))


def get_job_role(db: Session, job_role_id: int) -> JobRole:
    job_role = db.get(JobRole, job_role_id)
    if job_role is None:
        raise not_found("Job role")
    return job_role


def create_job_role(db: Session, data: JobRoleCreate) -> JobRole:
    _check_name_free(db, data.name)
    _check_skills_exist(db, data.skills)
    job_role = JobRole(name=data.name)
    job_role.skills = [
        JobRoleSkill(skill_id=item.skill_id, minimum_level=item.minimum_level)
        for item in data.skills
    ]
    db.add(job_role)
    db.commit()
    return job_role


def update_job_role(db: Session, job_role_id: int, data: JobRoleUpdate) -> JobRole:
    job_role = get_job_role(db, job_role_id)
    changes = data.changes()
    if "name" in changes:
        _check_name_free(db, changes["name"], own_id=job_role.id)
    if "skills" in changes:
        _check_skills_exist(db, data.skills or [])

    if "name" in changes:
        job_role.name = changes["name"]
    if "skills" in changes:
        _replace_skills(job_role, data.skills or [])
    db.commit()
    return job_role


def delete_job_role(db: Session, job_role_id: int) -> None:
    job_role = get_job_role(db, job_role_id)
    if job_role.has_users:
        raise AppError(409, "in_use", "This job role is assigned to an employee.")
    db.delete(job_role)
    db.commit()


def _replace_skills(job_role: JobRole, wanted: list[RequiredSkillIn]) -> None:
    """Update rows in place: deleting and re-adding the same key in one save would clash."""
    wanted_by_skill = {item.skill_id: item.minimum_level for item in wanted}
    kept = []
    for row in job_role.skills:
        if row.skill_id in wanted_by_skill:
            row.minimum_level = wanted_by_skill.pop(row.skill_id)
            kept.append(row)
    kept.extend(
        JobRoleSkill(skill_id=skill_id, minimum_level=level)
        for skill_id, level in wanted_by_skill.items()
    )
    job_role.skills = kept


def _check_skills_exist(db: Session, items: list[RequiredSkillIn]) -> None:
    ids = {item.skill_id for item in items}
    if not ids:
        return
    found = set(db.scalars(select(Skill.id).where(Skill.id.in_(ids))))
    if found != ids:
        raise AppError(422, "unknown_skill", "One or more skills do not exist.")


def _check_name_free(db: Session, name: str, own_id: int | None = None) -> None:
    existing = db.scalar(select(JobRole.id).where(JobRole.name_key == name.casefold()))
    if existing is not None and existing != own_id:
        raise AppError(409, "duplicate_name", "That name is already in use.")

from datetime import date
from decimal import Decimal

from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from app.core.errors import forbidden, invalid_state, not_found, validation_error
from app.models.entities import Contract, Project, ProjectRequirement, Proposal, User
from app.schemas.api import ProjectCreate, ProjectUpdate


def project_out(db: Session, project: Project, user: User | None = None) -> dict:
    client = db.get(User, project.client_id)
    count = db.scalar(select(func.count()).select_from(Proposal).where(Proposal.project_id == project.id)) or 0
    mine = None
    if user is not None and user.role == "freelancer":
        mine = db.scalar(select(Proposal.status).where(Proposal.project_id == project.id, Proposal.freelancer_id == user.id))
    return {
        "id": project.id,
        "client_id": project.client_id,
        "client_name": client.full_name if client else None,
        "title": project.title,
        "description": project.description,
        "budget": project.budget,
        "deadline": project.deadline,
        "status": project.status,
        "requirements": project.requirements,
        "proposal_count": count,
        "my_proposal_status": mine,
        "created_at": project.created_at,
    }


def _check_deadline(deadline: date | None) -> None:
    if deadline is not None and deadline < date.today():
        raise validation_error("deadline cannot be in the past")


def _own_project(db: Session, client: User, project_id: int) -> Project:
    project = db.get(Project, project_id)
    if not project or project.client_id != client.id:
        raise not_found("Project")
    return project


def _set_requirements(project: Project, texts: list[str]) -> None:
    project.requirements.clear()
    for i, text in enumerate(texts):
        project.requirements.append(ProjectRequirement(text=text, position=i))


def create_project(db: Session, client: User, data: ProjectCreate) -> Project:
    _check_deadline(data.deadline)
    project = Project(client_id=client.id, title=data.title.strip(), description=data.description, budget=data.budget, deadline=data.deadline, status="draft")
    _set_requirements(project, data.requirements)
    db.add(project)
    db.commit()
    return project


def update_project(db: Session, client: User, project_id: int, data: ProjectUpdate) -> Project:
    project = _own_project(db, client, project_id)
    if project.status not in ("draft", "published"):
        raise invalid_state("Only draft or published projects can be edited")
    if data.deadline != project.deadline:
        _check_deadline(data.deadline)
    project.title = data.title.strip()
    project.description = data.description
    project.budget = data.budget
    project.deadline = data.deadline
    _set_requirements(project, data.requirements)
    if project.status == "published" and not project.requirements:
        raise validation_error("a published project needs at least one requirement")
    db.commit()
    return project


def publish_project(db: Session, client: User, project_id: int) -> Project:
    project = _own_project(db, client, project_id)
    if project.status != "draft":
        raise invalid_state("Only a draft project can be published")
    if not project.requirements:
        raise validation_error("add at least one requirement before publishing")
    project.status = "published"
    db.commit()
    return project


def _has_live_contract(db: Session, project_id: int) -> bool:
    return db.scalar(select(func.count()).select_from(Contract).where(Contract.project_id == project_id, Contract.status != "cancelled")) > 0


def close_project(db: Session, client: User, project_id: int) -> Project:
    project = _own_project(db, client, project_id)
    if _has_live_contract(db, project.id) or project.status not in ("draft", "published"):
        raise invalid_state("A project with an active or completed contract cannot be closed")
    project.status = "closed"
    db.commit()
    return project


def list_projects(db: Session, user: User, q: str | None = None, status: str | None = None, min_budget: Decimal | None = None, max_budget: Decimal | None = None) -> list[Project]:
    stmt = select(Project).order_by(Project.id.desc())
    if user.role == "client":
        stmt = stmt.where(Project.client_id == user.id)
    elif user.role == "freelancer":
        mine = select(Proposal.project_id).where(Proposal.freelancer_id == user.id)
        stmt = stmt.where(or_(Project.status == "published", Project.id.in_(mine)))
    if q:
        like = f"%{q.strip()}%"
        stmt = stmt.where(or_(Project.title.ilike(like), Project.description.ilike(like)))
    if status:
        stmt = stmt.where(Project.status == status)
    if min_budget is not None:
        stmt = stmt.where(Project.budget >= min_budget)
    if max_budget is not None:
        stmt = stmt.where(Project.budget <= max_budget)
    return list(db.scalars(stmt))


def get_project(db: Session, user: User, project_id: int) -> Project:
    project = db.get(Project, project_id)
    if not project:
        raise not_found("Project")
    if user.role == "admin":
        return project
    if user.role == "client":
        if project.client_id != user.id:
            raise not_found("Project")
        return project
    if project.status == "published":
        return project
    has_proposal = db.scalar(select(func.count()).select_from(Proposal).where(Proposal.project_id == project.id, Proposal.freelancer_id == user.id))
    if not has_proposal:
        raise not_found("Project")
    return project


__all__ = ["forbidden"]

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.errors import invalid_state, not_found
from app.models.entities import Contract, Milestone, Project, User
from app.services.access import contract_for_user, require_active


def contract_out(db: Session, c: Contract) -> dict:
    project = db.get(Project, c.project_id)
    client = db.get(User, c.client_id)
    freelancer = db.get(User, c.freelancer_id)
    return {
        "id": c.id,
        "project_id": c.project_id,
        "project_title": project.title if project else None,
        "proposal_id": c.proposal_id,
        "client_id": c.client_id,
        "client_name": client.full_name if client else None,
        "freelancer_id": c.freelancer_id,
        "freelancer_name": freelancer.full_name if freelancer else None,
        "amount": c.amount,
        "status": c.status,
        "created_at": c.created_at,
    }


def list_contracts(db: Session, user: User) -> list[Contract]:
    stmt = select(Contract).order_by(Contract.id.desc())
    if user.role == "client":
        stmt = stmt.where(Contract.client_id == user.id)
    elif user.role == "freelancer":
        stmt = stmt.where(Contract.freelancer_id == user.id)
    return list(db.scalars(stmt))


def get_contract(db: Session, user: User, contract_id: int) -> Contract:
    return contract_for_user(db, user, contract_id)


def _client_contract(db: Session, client: User, contract_id: int) -> Contract:
    contract = contract_for_user(db, client, contract_id)
    if contract.client_id != client.id:
        raise not_found("Contract")
    return contract


def complete_contract(db: Session, client: User, contract_id: int) -> Contract:
    contract = _client_contract(db, client, contract_id)
    require_active(contract)
    milestones = list(db.scalars(select(Milestone).where(Milestone.contract_id == contract.id)))
    if not milestones:
        raise invalid_state("Add at least one milestone before completing the contract")
    if any(m.status != "completed" for m in milestones):
        raise invalid_state("All milestones must be completed before completing the contract")
    contract.status = "completed"
    project = db.get(Project, contract.project_id)
    if project:
        project.status = "completed"
    db.commit()
    return contract


def cancel_contract(db: Session, client: User, contract_id: int) -> Contract:
    contract = _client_contract(db, client, contract_id)
    require_active(contract)
    contract.status = "cancelled"
    project = db.get(Project, contract.project_id)
    if project and project.status == "in_progress":
        project.status = "published"
    db.commit()
    return contract


__all__ = ["func"]

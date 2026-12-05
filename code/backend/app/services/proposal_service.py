from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.errors import AppError, invalid_state, not_found
from app.models.entities import Contract, Project, Proposal, User
from app.schemas.api import ProposalCreate
from app.services.project_service import _has_live_contract


def proposal_out(db: Session, p: Proposal) -> dict:
    project = db.get(Project, p.project_id)
    freelancer = db.get(User, p.freelancer_id)
    contract_id = db.scalar(select(Contract.id).where(Contract.proposal_id == p.id))
    return {
        "id": p.id,
        "project_id": p.project_id,
        "project_title": project.title if project else None,
        "freelancer_id": p.freelancer_id,
        "freelancer_name": freelancer.full_name if freelancer else None,
        "cover_letter": p.cover_letter,
        "bid_amount": p.bid_amount,
        "estimated_days": p.estimated_days,
        "status": p.status,
        "contract_id": contract_id,
        "created_at": p.created_at,
    }


def submit_proposal(db: Session, freelancer: User, project_id: int, data: ProposalCreate) -> Proposal:
    project = db.get(Project, project_id)
    if not project or project.status != "published":
        raise not_found("Project")
    exists = db.scalar(select(func.count()).select_from(Proposal).where(Proposal.project_id == project_id, Proposal.freelancer_id == freelancer.id))
    if exists:
        raise AppError(409, "DUPLICATE_PROPOSAL", "You have already submitted a proposal for this project")
    proposal = Proposal(project_id=project_id, freelancer_id=freelancer.id, cover_letter=data.cover_letter.strip(), bid_amount=data.bid_amount, estimated_days=data.estimated_days, status="pending")
    db.add(proposal)
    db.commit()
    return proposal


def _get(db: Session, proposal_id: int) -> Proposal:
    proposal = db.get(Proposal, proposal_id)
    if not proposal:
        raise not_found("Proposal")
    return proposal


def withdraw_proposal(db: Session, freelancer: User, proposal_id: int) -> Proposal:
    proposal = _get(db, proposal_id)
    if proposal.freelancer_id != freelancer.id:
        raise not_found("Proposal")
    if proposal.status != "pending":
        raise invalid_state("Only pending proposals can be withdrawn")
    proposal.status = "withdrawn"
    db.commit()
    return proposal


def list_for_project(db: Session, user: User, project_id: int) -> list[Proposal]:
    project = db.get(Project, project_id)
    if not project:
        raise not_found("Project")
    stmt = select(Proposal).where(Proposal.project_id == project_id).order_by(Proposal.id)
    if user.role == "client":
        if project.client_id != user.id:
            raise not_found("Project")
    elif user.role == "freelancer":
        stmt = stmt.where(Proposal.freelancer_id == user.id)
    return list(db.scalars(stmt))


def list_mine(db: Session, freelancer: User) -> list[Proposal]:
    return list(db.scalars(select(Proposal).where(Proposal.freelancer_id == freelancer.id).order_by(Proposal.id.desc())))


def _owned_pending(db: Session, client: User, proposal_id: int) -> tuple[Proposal, Project]:
    proposal = _get(db, proposal_id)
    project = db.get(Project, proposal.project_id)
    if not project or project.client_id != client.id:
        raise not_found("Proposal")
    if proposal.status != "pending":
        raise invalid_state("Only pending proposals can be accepted or rejected")
    return proposal, project


def accept_proposal(db: Session, client: User, proposal_id: int) -> Contract:
    """Atomic (BR-S1): contract created, other proposals rejected, project in_progress."""
    proposal, project = _owned_pending(db, client, proposal_id)
    if project.status != "published" or _has_live_contract(db, project.id):
        raise invalid_state("This project is not open for accepting proposals")
    contract = Contract(project_id=project.id, proposal_id=proposal.id, client_id=client.id, freelancer_id=proposal.freelancer_id, amount=proposal.bid_amount, status="active")
    proposal.status = "accepted"
    others = db.scalars(select(Proposal).where(Proposal.project_id == project.id, Proposal.id != proposal.id, Proposal.status == "pending"))
    for other in others:
        other.status = "rejected"
    project.status = "in_progress"
    db.add(contract)
    db.commit()
    return contract


def reject_proposal(db: Session, client: User, proposal_id: int) -> Proposal:
    proposal, _ = _owned_pending(db, client, proposal_id)
    proposal.status = "rejected"
    db.commit()
    return proposal

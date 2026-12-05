from decimal import Decimal

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.entities import Contract, Milestone, Payment, Project, Proposal, User


def _count(db: Session, stmt) -> int:
    return db.scalar(select(func.count()).select_from(stmt.subquery())) or 0


def get_dashboard(db: Session, user: User) -> dict:
    if user.role == "client":
        projects = select(Project).where(Project.client_id == user.id)
        contracts = select(Contract).where(Contract.client_id == user.id)
        pending = select(Proposal).join(Project, Proposal.project_id == Project.id).where(Project.client_id == user.id, Proposal.status == "pending")
        paid = db.scalars(select(Payment.amount).join(Milestone, Payment.milestone_id == Milestone.id).join(Contract, Milestone.contract_id == Contract.id).where(Contract.client_id == user.id, Payment.status == "paid"))
        return {
            "role": "client",
            "draft_projects": _count(db, projects.where(Project.status == "draft")),
            "open_projects": _count(db, projects.where(Project.status == "published")),
            "pending_proposals": _count(db, pending),
            "active_contracts": _count(db, contracts.where(Contract.status == "active")),
            "total_paid": float(sum(paid, Decimal("0"))),
        }
    if user.role == "freelancer":
        mine = select(Proposal).where(Proposal.freelancer_id == user.id)
        contracts = select(Contract).where(Contract.freelancer_id == user.id)
        received = db.scalars(select(Payment.amount).join(Milestone, Payment.milestone_id == Milestone.id).join(Contract, Milestone.contract_id == Contract.id).where(Contract.freelancer_id == user.id, Payment.status == "paid"))
        return {
            "role": "freelancer",
            "pending_proposals": _count(db, mine.where(Proposal.status == "pending")),
            "accepted_proposals": _count(db, mine.where(Proposal.status == "accepted")),
            "active_contracts": _count(db, contracts.where(Contract.status == "active")),
            "total_received": float(sum(received, Decimal("0"))),
        }
    paid = db.scalars(select(Payment.amount).where(Payment.status == "paid"))
    return {
        "role": "admin",
        "total_users": db.scalar(select(func.count()).select_from(User)) or 0,
        "suspended_users": db.scalar(select(func.count()).select_from(User).where(User.is_active.is_(False))) or 0,
        "total_projects": db.scalar(select(func.count()).select_from(Project)) or 0,
        "active_contracts": db.scalar(select(func.count()).select_from(Contract).where(Contract.status == "active")) or 0,
        "total_paid": float(sum(paid, Decimal("0"))),
    }

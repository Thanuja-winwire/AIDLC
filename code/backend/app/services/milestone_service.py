from decimal import Decimal

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.errors import invalid_state, not_found, validation_error
from app.models.entities import Deliverable, Milestone, Payment, User
from app.schemas.api import MilestoneCreate
from app.services.access import contract_for_user, milestone_for_user, require_active


def milestone_out(db: Session, m: Milestone) -> dict:
    paid = db.scalars(select(Payment.amount).where(Payment.milestone_id == m.id, Payment.status == "paid"))
    return {
        "id": m.id,
        "contract_id": m.contract_id,
        "title": m.title,
        "description": m.description,
        "amount": m.amount,
        "due_date": m.due_date,
        "status": m.status,
        "paid_total": sum(paid, Decimal("0")),
    }


def _client_contract(db: Session, client: User, contract_id: int):
    contract = contract_for_user(db, client, contract_id)
    if contract.client_id != client.id:
        raise not_found("Contract")
    return contract


def _check_budget(db: Session, contract, amount: Decimal, exclude_id: int | None = None) -> None:
    stmt = select(Milestone.amount).where(Milestone.contract_id == contract.id)
    if exclude_id is not None:
        stmt = stmt.where(Milestone.id != exclude_id)
    total = sum(db.scalars(stmt), Decimal("0")) + amount
    if total > contract.amount:
        raise validation_error(f"milestone amounts ({total}) cannot exceed the contract amount ({contract.amount})")


def create_milestone(db: Session, client: User, contract_id: int, data: MilestoneCreate) -> Milestone:
    contract = _client_contract(db, client, contract_id)
    require_active(contract)
    _check_budget(db, contract, data.amount)
    m = Milestone(contract_id=contract.id, title=data.title.strip(), description=data.description, amount=data.amount, due_date=data.due_date, status="pending")
    db.add(m)
    db.commit()
    return m


def update_milestone(db: Session, client: User, milestone_id: int, data: MilestoneCreate) -> Milestone:
    m, contract = milestone_for_user(db, client, milestone_id)
    if contract.client_id != client.id:
        raise not_found("Milestone")
    require_active(contract)
    if m.status == "completed":
        raise invalid_state("A completed milestone cannot be edited")
    _check_budget(db, contract, data.amount, exclude_id=m.id)
    paid = sum(db.scalars(select(Payment.amount).where(Payment.milestone_id == m.id, Payment.status != "failed")), Decimal("0"))
    if data.amount < paid:
        raise validation_error("milestone amount cannot be below what has already been recorded as paid")
    m.title, m.description, m.amount, m.due_date = data.title.strip(), data.description, data.amount, data.due_date
    db.commit()
    return m


def delete_milestone(db: Session, client: User, milestone_id: int) -> None:
    m, contract = milestone_for_user(db, client, milestone_id)
    if contract.client_id != client.id:
        raise not_found("Milestone")
    require_active(contract)
    has_children = db.scalar(select(Deliverable.id).where(Deliverable.milestone_id == m.id)) or db.scalar(select(Payment.id).where(Payment.milestone_id == m.id))
    if has_children:
        raise invalid_state("A milestone with deliverables or payments cannot be deleted")
    db.delete(m)
    db.commit()


def list_milestones(db: Session, user: User, contract_id: int) -> list[Milestone]:
    contract = contract_for_user(db, user, contract_id)
    return list(db.scalars(select(Milestone).where(Milestone.contract_id == contract.id).order_by(Milestone.id)))

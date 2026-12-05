"""Shared access checks for contract-scoped data (BR-A3..A6).

Non-parties get 404 (not 403) so the existence of a contract is not leaked.
"""
from sqlalchemy.orm import Session

from app.core.errors import invalid_state, not_found
from app.models.entities import Contract, Milestone, User


def is_party(user: User, contract: Contract) -> bool:
    return user.id in (contract.client_id, contract.freelancer_id)


def contract_for_user(db: Session, user: User, contract_id: int) -> Contract:
    contract = db.get(Contract, contract_id)
    if not contract or not (user.role == "admin" or is_party(user, contract)):
        raise not_found("Contract")
    return contract


def milestone_for_user(db: Session, user: User, milestone_id: int) -> tuple[Milestone, Contract]:
    milestone = db.get(Milestone, milestone_id)
    if not milestone:
        raise not_found("Milestone")
    contract = contract_for_user(db, user, milestone.contract_id)
    return milestone, contract


def require_active(contract: Contract) -> None:
    if contract.status != "active":
        raise invalid_state("This contract is not active")

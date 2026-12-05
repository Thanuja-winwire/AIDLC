from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.errors import forbidden, invalid_state, not_found, validation_error
from app.models.entities import Deliverable, User
from app.schemas.api import DeliverableCreate
from app.services.access import milestone_for_user, require_active


def submit_deliverable(db: Session, freelancer: User, milestone_id: int, data: DeliverableCreate) -> Deliverable:
    milestone, contract = milestone_for_user(db, freelancer, milestone_id)
    if contract.freelancer_id != freelancer.id:
        raise not_found("Milestone")
    require_active(contract)
    if milestone.status == "completed":
        raise invalid_state("This milestone is already completed")
    link = (data.link or "").strip() or None
    notes = (data.notes or "").strip() or None
    if not link and not notes:
        raise validation_error("provide a link or notes for the deliverable")
    if link and not link.lower().startswith(("http://", "https://")):
        raise validation_error("link must start with http:// or https://")
    d = Deliverable(milestone_id=milestone.id, submitted_by=freelancer.id, title=data.title.strip(), link=link, notes=notes, status="submitted")
    if milestone.status == "pending":
        milestone.status = "in_progress"
    db.add(d)
    db.commit()
    return d


def _client_deliverable(db: Session, client: User, deliverable_id: int):
    d = db.get(Deliverable, deliverable_id)
    if not d:
        raise not_found("Deliverable")
    milestone, contract = milestone_for_user(db, client, d.milestone_id)
    if contract.client_id != client.id:
        raise not_found("Deliverable")
    require_active(contract)
    if d.status != "submitted":
        raise invalid_state("Only submitted deliverables can be accepted or rejected")
    return d, milestone


def accept_deliverable(db: Session, client: User, deliverable_id: int) -> Deliverable:
    d, milestone = _client_deliverable(db, client, deliverable_id)
    d.status = "accepted"
    d.feedback = None
    milestone.status = "completed"
    db.commit()
    return d


def reject_deliverable(db: Session, client: User, deliverable_id: int, feedback: str) -> Deliverable:
    if not feedback or not feedback.strip():
        raise validation_error("feedback is required when rejecting a deliverable")
    d, milestone = _client_deliverable(db, client, deliverable_id)
    d.status = "rejected"
    d.feedback = feedback.strip()
    if milestone.status != "completed":
        milestone.status = "in_progress"
    db.commit()
    return d


def list_deliverables(db: Session, user: User, milestone_id: int) -> list[Deliverable]:
    milestone, _ = milestone_for_user(db, user, milestone_id)
    return list(db.scalars(select(Deliverable).where(Deliverable.milestone_id == milestone.id).order_by(Deliverable.id)))


__all__ = ["forbidden"]

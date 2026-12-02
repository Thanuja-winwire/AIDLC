from datetime import timedelta
from typing import List, Optional

from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.models import Interaction, User, utcnow
from app.schemas import InteractionCreate, InteractionOut
from app.services import leads as lead_service


def to_out(i: Interaction) -> InteractionOut:
    return InteractionOut(
        id=i.id,
        type=i.type,
        summary=i.summary,
        occurred_at=i.occurred_at,
        author_id=i.author_id,
        author_name=i.author.name if i.author else None,
        customer_id=i.customer_id,
        lead_id=i.lead_id,
    )


def _visible_query(db: Session, user: User):
    return lead_service.restrict_to_visible(db.query(Interaction), Interaction, Interaction.author_id, user)


def list_interactions(
    db: Session, user: User, customer_id: Optional[int], lead_id: Optional[int], limit: Optional[int] = None
) -> List[Interaction]:
    query = _visible_query(db, user)
    if customer_id is not None:
        query = query.filter(Interaction.customer_id == customer_id)
    if lead_id is not None:
        query = query.filter(Interaction.lead_id == lead_id)
    query = query.order_by(Interaction.occurred_at.desc(), Interaction.id.desc())
    if limit is not None:
        query = query.limit(limit)
    return query.all()


def create_interaction(db: Session, user: User, data: InteractionCreate) -> Interaction:
    lead_service.check_target(db, user, data.customer_id, data.lead_id)
    occurred_at = data.occurred_at or utcnow()
    if occurred_at > utcnow() + timedelta(days=1):
        raise HTTPException(status_code=400, detail="occurred_at cannot be more than 1 day in the future")
    interaction = Interaction(
        type=data.type,
        summary=data.summary.strip(),
        occurred_at=occurred_at,
        author_id=user.id,
        customer_id=data.customer_id,
        lead_id=data.lead_id,
    )
    db.add(interaction)
    db.commit()
    db.refresh(interaction)
    return interaction


def delete_interaction(db: Session, user: User, interaction_id: int) -> None:
    interaction = _visible_query(db, user).filter(Interaction.id == interaction_id).first()
    if interaction is None:
        raise HTTPException(status_code=404, detail="Interaction not found")
    if user.role != "admin" and interaction.author_id != user.id:
        raise HTTPException(status_code=403, detail="Only the author or an admin can delete an interaction")
    db.delete(interaction)
    db.commit()

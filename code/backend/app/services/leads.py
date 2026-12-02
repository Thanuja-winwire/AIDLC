from typing import Optional

from fastapi import HTTPException
from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from app.models import Customer, Lead, PipelineStage, StageHistory, User
from app.schemas import LeadCreate, LeadOut, LeadUpdate
from app.security import scope_query
from app.services import customers as customer_service
from app.services import like, paginate
from app.services.auth_users import get_active_user_or_400


def status_for_stage(stage: PipelineStage) -> str:
    if stage.is_won:
        return "won"
    if stage.is_lost:
        return "lost"
    return "open"


def add_history(db: Session, lead: Lead, from_stage_id: Optional[int], to_stage_id: int, user_id: int) -> None:
    db.add(StageHistory(lead_id=lead.id, from_stage_id=from_stage_id, to_stage_id=to_stage_id, changed_by=user_id))


def to_out(lead: Lead) -> LeadOut:
    return LeadOut(
        id=lead.id,
        name=lead.name,
        company=lead.company,
        email=lead.email,
        phone=lead.phone,
        source=lead.source,
        estimated_value=float(lead.estimated_value or 0),
        status=lead.status,
        stage_id=lead.stage_id,
        stage_name=lead.stage.name if lead.stage else None,
        owner_id=lead.owner_id,
        owner_name=lead.owner.name if lead.owner else None,
        customer_id=lead.customer_id,
        created_at=lead.created_at,
        updated_at=lead.updated_at,
    )


def get_visible(db: Session, user: User, lead_id: int) -> Lead:
    lead = scope_query(db.query(Lead), Lead, user).filter(Lead.id == lead_id).first()
    if lead is None:
        raise HTTPException(status_code=404, detail="Lead not found")
    return lead


def check_target(db: Session, user: User, customer_id: Optional[int], lead_id: Optional[int]) -> None:
    """Exactly one of customer_id / lead_id, and it must be visible to the user (400 otherwise)."""
    if (customer_id is None) == (lead_id is None):
        raise HTTPException(status_code=400, detail="Provide exactly one of customer_id or lead_id")
    try:
        if customer_id is not None:
            customer_service.get_visible(db, user, customer_id)
        else:
            get_visible(db, user, lead_id)
    except HTTPException:
        raise HTTPException(status_code=400, detail="Customer or lead not found")


def restrict_to_visible(query, model, owner_column, user: User):
    """Limit reminders/interactions to those the user owns or that hang off their own customer/lead."""
    if user.role == "admin":
        return query
    own_customers = select(Customer.id).where(Customer.owner_id == user.id)
    own_leads = select(Lead.id).where(Lead.owner_id == user.id)
    return query.filter(
        or_(
            owner_column == user.id,
            model.customer_id.in_(own_customers),
            model.lead_id.in_(own_leads),
        )
    )


def list_leads(db: Session, user: User, q, status, stage_id, source, page: int, page_size: int) -> dict:
    query = scope_query(db.query(Lead), Lead, user)
    if q and q.strip():
        pattern = like(q.strip())
        query = query.filter(
            or_(
                Lead.name.ilike(pattern, escape="\\"),
                Lead.company.ilike(pattern, escape="\\"),
                Lead.email.ilike(pattern, escape="\\"),
                Lead.phone.ilike(pattern, escape="\\"),
            )
        )
    if status:
        query = query.filter(Lead.status == status)
    if stage_id is not None:
        query = query.filter(Lead.stage_id == stage_id)
    if source and source.strip():
        query = query.filter(Lead.source.ilike(like(source.strip()), escape="\\"))
    query = query.order_by(Lead.created_at.desc(), Lead.id.desc())
    return paginate(query, page, page_size, to_out)


def _check_customer(db: Session, user: User, customer_id: Optional[int]) -> None:
    if customer_id is None:
        return
    try:
        customer_service.get_visible(db, user, customer_id)
    except HTTPException:
        raise HTTPException(status_code=400, detail="Customer not found")


def create_lead(db: Session, user: User, data: LeadCreate) -> Lead:
    if data.stage_id is not None:
        stage = db.get(PipelineStage, data.stage_id)
        if stage is None:
            raise HTTPException(status_code=400, detail="Stage not found")
    else:
        stage = db.query(PipelineStage).order_by(PipelineStage.position, PipelineStage.id).first()
        if stage is None:
            raise HTTPException(status_code=400, detail="No pipeline stages configured")
    _check_customer(db, user, data.customer_id)
    lead = Lead(
        name=data.name.strip(),
        company=data.company,
        email=data.email,
        phone=data.phone,
        source=data.source,
        estimated_value=data.estimated_value,
        stage_id=stage.id,
        status=status_for_stage(stage),
        owner_id=user.id,
        customer_id=data.customer_id,
    )
    db.add(lead)
    db.flush()
    add_history(db, lead, None, stage.id, user.id)
    db.commit()
    db.refresh(lead)
    return lead


def update_lead(db: Session, user: User, lead_id: int, data: LeadUpdate) -> Lead:
    lead = get_visible(db, user, lead_id)
    values = data.model_dump(exclude_unset=True)
    for required in ("name", "estimated_value"):
        if required in values and values[required] is None:
            raise HTTPException(status_code=400, detail=f"{required} cannot be empty")
    if "customer_id" in values:
        _check_customer(db, user, values["customer_id"])
    for key, value in values.items():
        setattr(lead, key, value)
    db.commit()
    db.refresh(lead)
    return lead


def set_owner(db: Session, lead_id: int, owner_id: int) -> Lead:
    lead = db.get(Lead, lead_id)
    if lead is None:
        raise HTTPException(status_code=404, detail="Lead not found")
    get_active_user_or_400(db, owner_id)
    lead.owner_id = owner_id
    db.commit()
    db.refresh(lead)
    return lead


def convert_lead(db: Session, user: User, lead_id: int) -> Customer:
    lead = get_visible(db, user, lead_id)
    if lead.status == "converted":
        raise HTTPException(status_code=400, detail="Lead is already converted")
    customer = db.get(Customer, lead.customer_id) if lead.customer_id else None
    if customer is None:
        customer = Customer(
            name=lead.name,
            company=lead.company,
            email=lead.email,
            phone=lead.phone,
            notes=None,
            owner_id=lead.owner_id,
        )
        db.add(customer)
        db.flush()
    lead.customer_id = customer.id
    lead.status = "converted"
    db.commit()
    db.refresh(customer)
    return customer

from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User
from app.schemas import CustomerOut, LeadCreate, LeadOut, LeadStatus, LeadUpdate, OwnerUpdate, Page
from app.security import get_current_user, require_admin
from app.services import customers as customer_service
from app.services import leads as service

router = APIRouter(prefix="/api/leads", tags=["leads"])


@router.get("", response_model=Page[LeadOut])
def list_leads(
    q: Optional[str] = None,
    status: Optional[LeadStatus] = None,
    stage_id: Optional[int] = None,
    source: Optional[str] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return service.list_leads(db, user, q, status, stage_id, source, page, page_size)


@router.post("", response_model=LeadOut, status_code=201)
def create_lead(body: LeadCreate, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return service.to_out(service.create_lead(db, user, body))


@router.get("/{lead_id}", response_model=LeadOut)
def get_lead(lead_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return service.to_out(service.get_visible(db, user, lead_id))


@router.patch("/{lead_id}", response_model=LeadOut)
def update_lead(
    lead_id: int,
    body: LeadUpdate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return service.to_out(service.update_lead(db, user, lead_id, body))


@router.patch("/{lead_id}/owner", response_model=LeadOut)
def set_owner(
    lead_id: int,
    body: OwnerUpdate,
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return service.to_out(service.set_owner(db, lead_id, body.owner_id))


@router.post("/{lead_id}/convert", response_model=CustomerOut)
def convert_lead(lead_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return customer_service.to_out(service.convert_lead(db, user, lead_id))

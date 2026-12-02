from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User
from app.schemas import CustomerCreate, CustomerOut, CustomerUpdate, OwnerUpdate, Page
from app.security import get_current_user, require_admin
from app.services import customers as service

router = APIRouter(prefix="/api/customers", tags=["customers"])


@router.get("", response_model=Page[CustomerOut])
def list_customers(
    q: Optional[str] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return service.list_customers(db, user, q, page, page_size)


@router.post("", response_model=CustomerOut, status_code=201)
def create_customer(body: CustomerCreate, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return service.to_out(service.create_customer(db, user, body))


@router.get("/{customer_id}", response_model=CustomerOut)
def get_customer(customer_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return service.to_out(service.get_visible(db, user, customer_id))


@router.patch("/{customer_id}", response_model=CustomerOut)
def update_customer(
    customer_id: int,
    body: CustomerUpdate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return service.to_out(service.update_customer(db, user, customer_id, body))


@router.patch("/{customer_id}/owner", response_model=CustomerOut)
def set_owner(
    customer_id: int,
    body: OwnerUpdate,
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return service.to_out(service.set_owner(db, customer_id, body.owner_id))

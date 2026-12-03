from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Customer, User
from app.security import require_roles

router = APIRouter(prefix="/customers", tags=["customers"])


class CustomerOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    email: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None


class CustomerSelfUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=100)
    phone: Optional[str] = Field(default=None, max_length=30)
    address: Optional[str] = Field(default=None, max_length=300)


def _own_customer(user: User, db: Session) -> Customer:
    customer = db.scalar(select(Customer).where(Customer.user_id == user.id))
    if customer is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Profile not found")
    return customer


@router.get("/me", response_model=CustomerOut)
def get_my_profile(
    user: User = Depends(require_roles("customer")), db: Session = Depends(get_db)
) -> Customer:
    return _own_customer(user, db)


@router.patch("/me", response_model=CustomerOut)
def update_my_profile(
    payload: CustomerSelfUpdate,
    user: User = Depends(require_roles("customer")),
    db: Session = Depends(get_db),
) -> Customer:
    customer = _own_customer(user, db)
    if payload.name is not None:
        customer.name = payload.name.strip()
        user.name = customer.name
    if payload.phone is not None:
        customer.phone = payload.phone
        user.phone = payload.phone
    if payload.address is not None:
        customer.address = payload.address
    db.commit()
    db.refresh(customer)
    return customer

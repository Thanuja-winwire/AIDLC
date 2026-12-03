"""Customer registration and management (staff and admin only)."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Customer
from ..schemas import CustomerCreate, CustomerRead, CustomerUpdate
from ..security import require_roles

router = APIRouter(
    prefix="/customers",
    tags=["customers"],
    dependencies=[Depends(require_roles("staff", "admin"))],
)

DUPLICATE_EMAIL = "A customer with this email already exists"


def _email_taken(db: Session, email: str, exclude_id: int | None = None) -> bool:
    stmt = select(Customer.id).where(func.lower(Customer.email) == email.lower())
    if exclude_id is not None:
        stmt = stmt.where(Customer.id != exclude_id)
    return db.execute(stmt).first() is not None


@router.get("", response_model=list[CustomerRead])
def list_customers(q: str | None = None, db: Session = Depends(get_db)):
    stmt = select(Customer).order_by(Customer.name, Customer.id)
    term = (q or "").strip()
    if term:
        like = f"%{term.lower()}%"
        stmt = stmt.where(
            or_(
                func.lower(Customer.name).like(like),
                func.lower(func.coalesce(Customer.email, "")).like(like),
                func.coalesce(Customer.phone, "").like(f"%{term}%"),
            )
        )
    return db.execute(stmt).scalars().all()


@router.post("", response_model=CustomerRead, status_code=201)
def create_customer(body: CustomerCreate, db: Session = Depends(get_db)):
    if body.email and _email_taken(db, body.email):
        raise HTTPException(status_code=409, detail=DUPLICATE_EMAIL)
    customer = Customer(**body.model_dump())
    db.add(customer)
    db.commit()
    db.refresh(customer)
    return customer


@router.get("/{customer_id}", response_model=CustomerRead)
def get_customer(customer_id: int, db: Session = Depends(get_db)):
    customer = db.get(Customer, customer_id)
    if customer is None:
        raise HTTPException(status_code=404, detail="Customer not found")
    return customer


@router.patch("/{customer_id}", response_model=CustomerRead)
def update_customer(customer_id: int, body: CustomerUpdate, db: Session = Depends(get_db)):
    customer = db.get(Customer, customer_id)
    if customer is None:
        raise HTTPException(status_code=404, detail="Customer not found")
    changes = body.model_dump(exclude_unset=True)
    if changes.get("name") is None:
        changes.pop("name", None)
    new_email = changes.get("email")
    if new_email and _email_taken(db, new_email, exclude_id=customer.id):
        raise HTTPException(status_code=409, detail=DUPLICATE_EMAIL)
    for field, value in changes.items():
        setattr(customer, field, value)
    db.commit()
    db.refresh(customer)
    return customer

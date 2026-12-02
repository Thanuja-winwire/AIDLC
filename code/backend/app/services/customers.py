from fastapi import HTTPException
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.models import Customer, User
from app.schemas import CustomerCreate, CustomerOut, CustomerUpdate
from app.security import scope_query
from app.services import like, paginate
from app.services.auth_users import get_active_user_or_400


def to_out(c: Customer) -> CustomerOut:
    return CustomerOut(
        id=c.id,
        name=c.name,
        company=c.company,
        email=c.email,
        phone=c.phone,
        address=c.address,
        notes=c.notes,
        owner_id=c.owner_id,
        owner_name=c.owner.name if c.owner else None,
        created_at=c.created_at,
        updated_at=c.updated_at,
    )


def get_visible(db: Session, user: User, customer_id: int) -> Customer:
    customer = scope_query(db.query(Customer), Customer, user).filter(Customer.id == customer_id).first()
    if customer is None:
        raise HTTPException(status_code=404, detail="Customer not found")
    return customer


def list_customers(db: Session, user: User, q, page: int, page_size: int) -> dict:
    query = scope_query(db.query(Customer), Customer, user)
    if q and q.strip():
        pattern = like(q.strip())
        query = query.filter(
            or_(
                Customer.name.ilike(pattern, escape="\\"),
                Customer.company.ilike(pattern, escape="\\"),
                Customer.email.ilike(pattern, escape="\\"),
                Customer.phone.ilike(pattern, escape="\\"),
            )
        )
    query = query.order_by(Customer.created_at.desc(), Customer.id.desc())
    return paginate(query, page, page_size, to_out)


def create_customer(db: Session, user: User, data: CustomerCreate) -> Customer:
    customer = Customer(**data.model_dump(), owner_id=user.id)
    customer.name = customer.name.strip()
    db.add(customer)
    db.commit()
    db.refresh(customer)
    return customer


def update_customer(db: Session, user: User, customer_id: int, data: CustomerUpdate) -> Customer:
    customer = get_visible(db, user, customer_id)
    values = data.model_dump(exclude_unset=True)
    if "name" in values and values["name"] is None:
        raise HTTPException(status_code=400, detail="Name cannot be empty")
    for key, value in values.items():
        setattr(customer, key, value)
    db.commit()
    db.refresh(customer)
    return customer


def set_owner(db: Session, customer_id: int, owner_id: int) -> Customer:
    customer = db.get(Customer, customer_id)
    if customer is None:
        raise HTTPException(status_code=404, detail="Customer not found")
    get_active_user_or_400(db, owner_id)
    customer.owner_id = owner_id
    db.commit()
    db.refresh(customer)
    return customer

from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Service
from ..schemas import ServiceCreate, ServiceOut, ServiceUpdate
from ..security import get_current_user, require_roles

router = APIRouter(prefix="/api/services", tags=["services"])

_admin = require_roles("admin")


def _validate_price(price: Decimal) -> None:
    if price <= 0:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Price must be greater than 0")


@router.get("", response_model=list[ServiceOut])
def list_services(
    active_only: bool = False,
    db: Session = Depends(get_db),
    _user: dict = Depends(get_current_user),
):
    stmt = select(Service).order_by(Service.name, Service.id)
    if active_only:
        stmt = stmt.where(Service.active.is_(True))
    return db.scalars(stmt).all()


@router.post("", response_model=ServiceOut, status_code=status.HTTP_201_CREATED)
def create_service(body: ServiceCreate, db: Session = Depends(get_db), _admin_user: dict = Depends(_admin)):
    _validate_price(body.price)
    service = Service(**body.model_dump())
    db.add(service)
    db.commit()
    db.refresh(service)
    return service


@router.patch("/{service_id}", response_model=ServiceOut)
def update_service(
    service_id: int,
    body: ServiceUpdate,
    db: Session = Depends(get_db),
    _admin_user: dict = Depends(_admin),
):
    service = db.get(Service, service_id)
    if service is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Service not found")
    changes = body.model_dump(exclude_unset=True)
    if "price" in changes:
        if changes["price"] is None:
            raise HTTPException(status.HTTP_400_BAD_REQUEST, "Price must be greater than 0")
        _validate_price(changes["price"])
    # Order items hold their own unit_price snapshot, so editing the catalog never alters existing orders.
    for field, value in changes.items():
        if value is None and field != "description":
            continue
        setattr(service, field, value)
    db.commit()
    db.refresh(service)
    return service

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.service import Service
from app.schemas.service import ServiceCreate, ServiceUpdate


class ServiceNotFound(Exception):
    pass


def list_services(db: Session, active_only: bool = False) -> list[Service]:
    stmt = select(Service).order_by(Service.name)
    if active_only:
        stmt = stmt.where(Service.active.is_(True))
    return list(db.scalars(stmt))


def _get(db: Session, service_id: int) -> Service:
    service = db.get(Service, service_id)
    if service is None:
        raise ServiceNotFound(service_id)
    return service


def create_service(db: Session, data: ServiceCreate) -> Service:
    service = Service(name=data.name.strip(), description=data.description, price=data.price, unit_type=data.unit_type, active=True)
    db.add(service)
    db.commit()
    return service


def update_service(db: Session, service_id: int, data: ServiceUpdate) -> Service:
    # Only the catalog row changes; order items keep their own unit_price snapshot.
    service = _get(db, service_id)
    for field, value in data.model_dump(exclude_unset=True).items():
        if value is not None:
            setattr(service, field, value.strip() if field == "name" else value)
    db.commit()
    return service


def deactivate_service(db: Session, service_id: int) -> Service:
    service = _get(db, service_id)
    service.active = False  # soft delete (BR-07)
    db.commit()
    return service

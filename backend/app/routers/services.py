from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import get_current_user, require_role
from app.schemas.service import ServiceCreate, ServiceOut, ServiceUpdate
from app.services import catalog_service as svc

router = APIRouter(prefix="/services", tags=["services"])
admin_only = require_role("admin")


@router.get("", response_model=list[ServiceOut], dependencies=[Depends(get_current_user)])
def list_services(active_only: bool = False, db: Session = Depends(get_db)):
    return svc.list_services(db, active_only)


@router.post("", response_model=ServiceOut, status_code=status.HTTP_201_CREATED, dependencies=[Depends(admin_only)])
def create_service(data: ServiceCreate, db: Session = Depends(get_db)):
    return svc.create_service(db, data)


@router.put("/{service_id}", response_model=ServiceOut, dependencies=[Depends(admin_only)])
def update_service(service_id: int, data: ServiceUpdate, db: Session = Depends(get_db)):
    try:
        return svc.update_service(db, service_id, data)
    except svc.ServiceNotFound:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Service not found")


@router.delete("/{service_id}", response_model=ServiceOut, dependencies=[Depends(admin_only)])
def deactivate_service(service_id: int, db: Session = Depends(get_db)):
    try:
        return svc.deactivate_service(db, service_id)
    except svc.ServiceNotFound:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Service not found")

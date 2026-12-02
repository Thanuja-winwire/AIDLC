from typing import Optional

from fastapi import APIRouter, Depends, Response
from sqlalchemy.orm import Session

from app.deps import get_current_user, get_db
from app.models import User
from app.schemas import VehicleCreate, VehicleOut, VehicleUpdate
from app.services import vehicle_service as svc

router = APIRouter(prefix="/vehicles", tags=["vehicles"])


@router.get("", response_model=list[VehicleOut])
def list_vehicles(
    owner_id: Optional[int] = None, q: Optional[str] = None,
    db: Session = Depends(get_db), user: User = Depends(get_current_user),
):
    return svc.list_vehicles(db, user, owner_id, q)


@router.post("", response_model=VehicleOut, status_code=201)
def create_vehicle(
    data: VehicleCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)
):
    return svc.create(db, user, data)


@router.patch("/{vehicle_id}", response_model=VehicleOut)
def update_vehicle(
    vehicle_id: int, data: VehicleUpdate, db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    return svc.update(db, user, vehicle_id, data)


@router.delete("/{vehicle_id}", status_code=204)
def delete_vehicle(
    vehicle_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)
):
    svc.delete(db, user, vehicle_id)
    return Response(status_code=204)

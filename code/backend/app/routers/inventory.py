from typing import Optional

from fastapi import APIRouter, Depends, Response
from sqlalchemy.orm import Session

from app.deps import get_current_user, get_db, require_admin
from app.models import SlotStatus, User, VehicleType
from app.schemas import (
    AreaCreate, AreaOut, AreaUpdate, SlotCreate, SlotOut, SlotUpdate,
)
from app.services import inventory_service as svc

router = APIRouter(tags=["inventory"])


@router.get("/areas", response_model=list[AreaOut])
def list_areas(db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    from app.models import ParkingArea
    return [svc.area_out(db, a) for a in db.query(ParkingArea).order_by(ParkingArea.name).all()]


@router.post("/areas", response_model=AreaOut, status_code=201)
def create_area(data: AreaCreate, db: Session = Depends(get_db), _: User = Depends(require_admin)):
    return svc.area_out(db, svc.create_area(db, data))


@router.patch("/areas/{area_id}", response_model=AreaOut)
def update_area(
    area_id: int, data: AreaUpdate, db: Session = Depends(get_db), _: User = Depends(require_admin)
):
    return svc.area_out(db, svc.update_area(db, area_id, data))


@router.delete("/areas/{area_id}", status_code=204)
def delete_area(area_id: int, db: Session = Depends(get_db), _: User = Depends(require_admin)):
    svc.delete_area(db, area_id)
    return Response(status_code=204)


@router.get("/slots", response_model=list[SlotOut])
def list_slots(
    area_id: Optional[int] = None, vehicle_type: Optional[VehicleType] = None,
    status: Optional[SlotStatus] = None, db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    return svc.list_slots(db, area_id, vehicle_type, status)


@router.post("/slots", response_model=SlotOut, status_code=201)
def create_slot(data: SlotCreate, db: Session = Depends(get_db), _: User = Depends(require_admin)):
    return svc.slot_view(db, svc.create_slot(db, data))


@router.patch("/slots/{slot_id}", response_model=SlotOut)
def update_slot(
    slot_id: int, data: SlotUpdate, db: Session = Depends(get_db), _: User = Depends(require_admin)
):
    return svc.slot_view(db, svc.update_slot(db, slot_id, data))


@router.delete("/slots/{slot_id}", status_code=204)
def delete_slot(slot_id: int, db: Session = Depends(get_db), _: User = Depends(require_admin)):
    svc.delete_slot(db, slot_id)
    return Response(status_code=204)

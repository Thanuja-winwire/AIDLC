from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Role, User, Vehicle
from ..schemas import VehicleCreate, VehicleOut
from ..security import any_user, staff_only  # noqa: F401
from ..schemas import normalize_plate
from ..services.audit import log_audit

router = APIRouter(prefix="/vehicles", tags=["vehicles"])


@router.get("", response_model=list[VehicleOut])
def list_vehicles(plate: str | None = None, db: Session = Depends(get_db), user: User = Depends(any_user)):
    q = select(Vehicle).order_by(Vehicle.plate)
    if user.role == Role.CUSTOMER:
        q = q.where(Vehicle.owner_id == user.id)  # BR-2
    if plate:
        q = q.where(Vehicle.plate.contains(normalize_plate(plate)))
    return db.scalars(q.limit(200)).all()


@router.post("", response_model=VehicleOut, status_code=201)
def create_vehicle(data: VehicleCreate, db: Session = Depends(get_db), user: User = Depends(any_user)):
    existing = db.scalar(select(Vehicle).where(Vehicle.plate == data.plate))
    if existing is not None:
        # Attendants reuse an existing plate (walk-in); customers cannot duplicate (BR-10).
        if user.role != Role.CUSTOMER:
            return existing
        raise HTTPException(409, "Plate already registered")
    is_customer = user.role == Role.CUSTOMER
    vehicle = Vehicle(
        plate=data.plate,
        vehicle_type=data.vehicle_type,
        make=data.make,
        model=data.model,
        owner_id=user.id if is_customer else None,
        is_walk_in=not is_customer,
    )
    db.add(vehicle)
    try:
        db.flush()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "Plate already registered")
    log_audit(db, user.id, "VEHICLE_CREATE", "Vehicle", vehicle.id, {"plate": vehicle.plate})
    db.commit()
    return vehicle

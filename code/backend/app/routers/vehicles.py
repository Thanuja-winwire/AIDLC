from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Role, User, Vehicle
from ..schemas import VehicleIn, VehicleOut
from ..security import get_current_user, require_roles
from ..services import AppError, audit, normalize_plate

router = APIRouter(prefix="/vehicles", tags=["vehicles"])


class VehicleUpdate(BaseModel):
    make: str | None = Field(default=None, max_length=60)
    model: str | None = Field(default=None, max_length=60)


@router.get("", response_model=list[VehicleOut])
def list_vehicles(plate: str | None = None, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    q = db.query(Vehicle)
    if user.role == Role.CUSTOMER:
        q = q.filter(Vehicle.owner_id == user.id)
    if plate:
        q = q.filter(Vehicle.plate.like(f"%{normalize_plate(plate)}%"))
    return q.order_by(Vehicle.id).limit(200).all()


@router.post("", response_model=VehicleOut, status_code=201)
def create_vehicle(data: VehicleIn, db: Session = Depends(get_db),
                   user: User = Depends(require_roles(Role.CUSTOMER, Role.ATTENDANT, Role.ADMIN))):
    plate = normalize_plate(data.plate)
    existing = db.query(Vehicle).filter(Vehicle.plate == plate).first()
    if existing:
        if user.role != Role.CUSTOMER:
            return existing  # attendants reuse an existing plate
        raise AppError(409, "CONFLICT", "Plate is already registered")
    vehicle = Vehicle(plate=plate, vehicle_type=data.vehicle_type, make=data.make, model=data.model,
                      owner_id=user.id if user.role == Role.CUSTOMER else None,
                      is_walk_in=user.role != Role.CUSTOMER)
    db.add(vehicle)
    db.flush()
    audit.log(db, user.id, "VEHICLE_CREATE", "Vehicle", vehicle.id, {"plate": plate})
    db.commit()
    return vehicle


@router.patch("/{vehicle_id}", response_model=VehicleOut)
def update_vehicle(vehicle_id: int, data: VehicleUpdate, db: Session = Depends(get_db),
                   user: User = Depends(get_current_user)):
    v = db.get(Vehicle, vehicle_id)
    if v is None or (user.role == Role.CUSTOMER and v.owner_id != user.id):
        raise AppError(404, "NOT_FOUND", "Vehicle not found")
    for k, val in data.model_dump(exclude_unset=True).items():
        if val is not None:
            setattr(v, k, val)
    db.commit()
    return v

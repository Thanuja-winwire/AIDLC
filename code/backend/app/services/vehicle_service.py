from typing import Optional

from sqlalchemy.orm import Session

from app.errors import BadRequestError, ConflictError, NotFoundError
from app.models import ParkingSession, Reservation, Role, User, Vehicle, Violation
from app.schemas import VehicleCreate, VehicleUpdate


def normalize_plate(plate: str) -> str:
    return "".join(plate.split()).upper()


def get_vehicle(db: Session, user: User, vehicle_id: int) -> Vehicle:
    vehicle = db.get(Vehicle, vehicle_id)
    # Customers get 404 for vehicles that are not theirs (no information leak).
    if vehicle is None or (user.role == Role.customer and vehicle.owner_id != user.id):
        raise NotFoundError("Vehicle not found")
    return vehicle


def create(db: Session, user: User, data: VehicleCreate) -> Vehicle:
    if user.role == Role.customer:
        owner_id = user.id
    else:
        if data.owner_id is None:
            raise BadRequestError("owner_id is required when registering for a customer")
        owner = db.get(User, data.owner_id)
        if owner is None or owner.role != Role.customer:
            raise BadRequestError("Owner must be an existing customer")
        owner_id = owner.id
    plate = normalize_plate(data.plate_number)
    if not plate:
        raise BadRequestError("Plate number is required")
    if db.query(Vehicle).filter(Vehicle.plate_number == plate).first():
        raise ConflictError("This plate number is already registered")
    vehicle = Vehicle(plate_number=plate, vehicle_type=data.vehicle_type, owner_id=owner_id)
    db.add(vehicle)
    db.commit()
    db.refresh(vehicle)
    return vehicle


def list_vehicles(
    db: Session, user: User, owner_id: Optional[int] = None, q: Optional[str] = None
) -> list[Vehicle]:
    query = db.query(Vehicle)
    if user.role == Role.customer:
        query = query.filter(Vehicle.owner_id == user.id)
    elif owner_id:
        query = query.filter(Vehicle.owner_id == owner_id)
    if q:
        query = query.filter(Vehicle.plate_number.contains(normalize_plate(q)))
    return query.order_by(Vehicle.plate_number).all()


def update(db: Session, user: User, vehicle_id: int, data: VehicleUpdate) -> Vehicle:
    vehicle = get_vehicle(db, user, vehicle_id)
    if data.plate_number is not None:
        plate = normalize_plate(data.plate_number)
        other = db.query(Vehicle).filter(Vehicle.plate_number == plate, Vehicle.id != vehicle.id).first()
        if other:
            raise ConflictError("This plate number is already registered")
        vehicle.plate_number = plate
    if data.vehicle_type is not None and data.vehicle_type != vehicle.vehicle_type:
        in_use = (
            db.query(ParkingSession).filter(ParkingSession.vehicle_id == vehicle.id).first()
            or db.query(Reservation).filter(Reservation.vehicle_id == vehicle.id).first()
        )
        if in_use:
            raise ConflictError("Vehicle type cannot change once it has reservations or sessions")
        vehicle.vehicle_type = data.vehicle_type
    db.commit()
    db.refresh(vehicle)
    return vehicle


def delete(db: Session, user: User, vehicle_id: int) -> None:
    vehicle = get_vehicle(db, user, vehicle_id)
    used = (
        db.query(ParkingSession).filter(ParkingSession.vehicle_id == vehicle.id).first()
        or db.query(Reservation).filter(Reservation.vehicle_id == vehicle.id).first()
        or db.query(Violation).filter(Violation.vehicle_id == vehicle.id).first()
    )
    if used:
        raise ConflictError("Vehicle has history and cannot be deleted")
    db.delete(vehicle)
    db.commit()

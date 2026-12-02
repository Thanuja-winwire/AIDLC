from typing import Optional

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.errors import BadRequestError, ConflictError, NotFoundError
from app.models import (
    ParkingArea, ParkingSession, Reservation, ReservationStatus, Slot, SlotStatus,
    VehicleType, utcnow,
)
from app.schemas import AreaCreate, AreaOut, AreaUpdate, SlotCreate, SlotOut, SlotUpdate
from app.services.reservation_service import expire_stale


# ---------- areas ----------
def _slot_count(db: Session, area_id: int) -> int:
    return db.query(func.count(Slot.id)).filter(Slot.area_id == area_id).scalar() or 0


def area_out(db: Session, area: ParkingArea) -> AreaOut:
    out = AreaOut.model_validate(area)
    out.slot_count = _slot_count(db, area.id)
    return out


def get_area(db: Session, area_id: int) -> ParkingArea:
    area = db.get(ParkingArea, area_id)
    if area is None:
        raise NotFoundError("Parking area not found")
    return area


def create_area(db: Session, data: AreaCreate) -> ParkingArea:
    if db.query(ParkingArea).filter(ParkingArea.name == data.name).first():
        raise ConflictError("An area with this name already exists")
    area = ParkingArea(name=data.name, location=data.location, capacity=data.capacity)
    db.add(area)
    db.commit()
    db.refresh(area)
    return area


def update_area(db: Session, area_id: int, data: AreaUpdate) -> ParkingArea:
    area = get_area(db, area_id)
    if data.name is not None and data.name != area.name:
        if db.query(ParkingArea).filter(ParkingArea.name == data.name).first():
            raise ConflictError("An area with this name already exists")
        area.name = data.name
    if data.location is not None:
        area.location = data.location
    if data.capacity is not None:
        if data.capacity < _slot_count(db, area.id):
            raise ConflictError("Capacity cannot be lower than the number of existing slots")
        area.capacity = data.capacity
    db.commit()
    db.refresh(area)
    return area


def delete_area(db: Session, area_id: int) -> None:
    area = get_area(db, area_id)
    if _slot_count(db, area.id) > 0:
        raise ConflictError("Remove the area's slots before deleting it")
    db.delete(area)
    db.commit()


# ---------- slots ----------
def _has_active_session(db: Session, slot_id: int) -> bool:
    return db.query(ParkingSession).filter(
        ParkingSession.slot_id == slot_id, ParkingSession.exit_time.is_(None)
    ).first() is not None


def _reserved_now_ids(db: Session) -> set[int]:
    now = utcnow()
    rows = db.query(Reservation.slot_id).filter(
        Reservation.status == ReservationStatus.active,
        Reservation.start_time <= now, Reservation.end_time > now,
    ).all()
    return {r[0] for r in rows}


def _occupied_ids(db: Session) -> set[int]:
    rows = db.query(ParkingSession.slot_id).filter(ParkingSession.exit_time.is_(None)).all()
    return {r[0] for r in rows}


def slot_out(slot: Slot, occupied: set[int], reserved: set[int]) -> SlotOut:
    if slot.status == SlotStatus.out_of_service:
        status = SlotStatus.out_of_service
    elif slot.id in occupied:
        status = SlotStatus.occupied
    elif slot.id in reserved:
        status = SlotStatus.reserved
    else:
        status = SlotStatus.available
    return SlotOut(
        id=slot.id, area_id=slot.area_id, number=slot.number,
        vehicle_type=slot.vehicle_type, status=status,
    )


def list_slots(
    db: Session, area_id: Optional[int] = None, vehicle_type: Optional[VehicleType] = None,
    status: Optional[SlotStatus] = None,
) -> list[SlotOut]:
    expire_stale(db)
    q = db.query(Slot)
    if area_id:
        q = q.filter(Slot.area_id == area_id)
    if vehicle_type:
        q = q.filter(Slot.vehicle_type == vehicle_type)
    occupied, reserved = _occupied_ids(db), _reserved_now_ids(db)
    result = [slot_out(s, occupied, reserved) for s in q.order_by(Slot.area_id, Slot.number).all()]
    if status:
        result = [s for s in result if s.status == status]
    return result


def get_slot(db: Session, slot_id: int) -> Slot:
    slot = db.get(Slot, slot_id)
    if slot is None:
        raise NotFoundError("Slot not found")
    return slot


def slot_view(db: Session, slot: Slot) -> SlotOut:
    return slot_out(slot, _occupied_ids(db), _reserved_now_ids(db))


def create_slot(db: Session, data: SlotCreate) -> Slot:
    area = get_area(db, data.area_id)
    if db.query(Slot).filter(Slot.area_id == area.id, Slot.number == data.number).first():
        raise ConflictError("Slot number already exists in this area")
    if _slot_count(db, area.id) >= area.capacity:
        raise ConflictError("Area capacity reached")
    slot = Slot(area_id=area.id, number=data.number, vehicle_type=data.vehicle_type)
    db.add(slot)
    db.commit()
    db.refresh(slot)
    return slot


def _future_active_reservations(db: Session, slot_id: int) -> bool:
    return db.query(Reservation).filter(
        Reservation.slot_id == slot_id, Reservation.status == ReservationStatus.active,
        Reservation.end_time > utcnow(),
    ).first() is not None


def update_slot(db: Session, slot_id: int, data: SlotUpdate) -> Slot:
    slot = get_slot(db, slot_id)
    expire_stale(db)
    if data.number is not None and data.number != slot.number:
        if db.query(Slot).filter(Slot.area_id == slot.area_id, Slot.number == data.number).first():
            raise ConflictError("Slot number already exists in this area")
        slot.number = data.number
    if data.vehicle_type is not None and data.vehicle_type != slot.vehicle_type:
        if _has_active_session(db, slot.id) or _future_active_reservations(db, slot.id):
            raise ConflictError("Cannot change the slot type while it is in use or reserved")
        slot.vehicle_type = data.vehicle_type
    if data.out_of_service is True and slot.status != SlotStatus.out_of_service:
        if _has_active_session(db, slot.id):
            raise ConflictError("Slot has an active parking session")
        if _future_active_reservations(db, slot.id):
            raise ConflictError("Cancel the slot's active reservations first")
        slot.status = SlotStatus.out_of_service
    elif data.out_of_service is False and slot.status == SlotStatus.out_of_service:
        slot.status = SlotStatus.available
    db.commit()
    db.refresh(slot)
    return slot


def delete_slot(db: Session, slot_id: int) -> None:
    slot = get_slot(db, slot_id)
    used = (
        db.query(ParkingSession).filter(ParkingSession.slot_id == slot.id).first()
        or db.query(Reservation).filter(Reservation.slot_id == slot.id).first()
    )
    if used:
        raise ConflictError("Slot has history and cannot be deleted; set it out of service instead")
    db.delete(slot)
    db.commit()

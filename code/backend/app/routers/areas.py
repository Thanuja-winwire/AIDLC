from collections import Counter

from fastapi import APIRouter, Depends
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import ParkingArea, RecordStatus, ParkingRecord, Role, Slot, SlotStatus, User, ReservationStatus, Reservation
from ..schemas import AreaIn, AreaOut, AreaUpdate, SlotIn, SlotOut, SlotUpdate
from ..security import get_current_user, require_roles
from ..services import AppError, audit
from ..services.reservations import expire_stale, overlapping, reserved_slot_ids

router = APIRouter(tags=["areas"])
admin_only = require_roles(Role.ADMIN)


def area_out(a: ParkingArea) -> dict:
    return {"id": a.id, "name": a.name, "location": a.location, "capacity": a.capacity,
            "supported_vehicle_types": a.supported_vehicle_types, "is_active": a.is_active,
            "slot_count": len(a.slots)}


def slot_out(s: Slot, reserved: set[int]) -> dict:
    status = SlotStatus.RESERVED if (s.status == SlotStatus.AVAILABLE and s.id in reserved) else s.status
    return {"id": s.id, "area_id": s.area_id, "area_name": s.area.name, "number": s.number,
            "vehicle_type": s.vehicle_type, "status": status}


def _get_area(db: Session, area_id: int) -> ParkingArea:
    area = db.get(ParkingArea, area_id)
    if area is None:
        raise AppError(404, "NOT_FOUND", "Area not found")
    return area


@router.get("/areas", response_model=list[AreaOut])
def list_areas(db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    return [area_out(a) for a in db.query(ParkingArea).order_by(ParkingArea.id).all()]


@router.post("/areas", response_model=AreaOut, status_code=201)
def create_area(data: AreaIn, db: Session = Depends(get_db), admin: User = Depends(admin_only)):
    if db.query(ParkingArea).filter(ParkingArea.name == data.name).first():
        raise AppError(409, "CONFLICT", "Area name already exists")
    area = ParkingArea(name=data.name, location=data.location, capacity=data.capacity,
                       types_csv=",".join(sorted(set(data.supported_vehicle_types))))
    db.add(area)
    db.flush()
    audit.log(db, admin.id, "AREA_CREATE", "ParkingArea", area.id, {"name": area.name})
    db.commit()
    return area_out(area)


@router.patch("/areas/{area_id}", response_model=AreaOut)
def update_area(area_id: int, data: AreaUpdate, db: Session = Depends(get_db), admin: User = Depends(admin_only)):
    area = _get_area(db, area_id)
    ch = data.model_dump(exclude_unset=True)
    if ch.get("name") and ch["name"] != area.name and db.query(ParkingArea).filter(ParkingArea.name == ch["name"]).first():
        raise AppError(409, "CONFLICT", "Area name already exists")
    if ch.get("capacity") is not None and ch["capacity"] < len(area.slots):
        raise AppError(409, "CONFLICT", "Capacity cannot be lower than the number of slots")
    if ch.get("is_active") is False:
        busy = (db.query(ParkingRecord).join(Slot, ParkingRecord.slot_id == Slot.id)
                .filter(Slot.area_id == area.id, ParkingRecord.status == RecordStatus.ACTIVE).first())
        if busy:
            raise AppError(409, "CONFLICT", "Area has vehicles parked")
    for k, v in ch.items():
        if k == "supported_vehicle_types":
            area.types_csv = ",".join(sorted(set(v)))
        elif v is not None:
            setattr(area, k, v)
    audit.log(db, admin.id, "AREA_UPDATE", "ParkingArea", area.id, ch)
    db.commit()
    return area_out(area)


@router.get("/areas/{area_id}/slots", response_model=list[SlotOut])
def list_slots(area_id: int, db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    area = _get_area(db, area_id)
    expire_stale(db)
    reserved = reserved_slot_ids(db)
    return [slot_out(s, reserved) for s in sorted(area.slots, key=lambda s: s.id)]


@router.post("/areas/{area_id}/slots", response_model=SlotOut, status_code=201)
def create_slot(area_id: int, data: SlotIn, db: Session = Depends(get_db), admin: User = Depends(admin_only)):
    area = _get_area(db, area_id)
    if len(area.slots) >= area.capacity:
        raise AppError(409, "CONFLICT", "Area capacity reached")
    if data.vehicle_type not in area.supported_vehicle_types:
        raise AppError(422, "VALIDATION", "Vehicle type is not supported by this area")
    slot = Slot(area_id=area.id, number=data.number, vehicle_type=data.vehicle_type, status=SlotStatus.AVAILABLE)
    db.add(slot)
    try:
        db.flush()
    except IntegrityError:
        db.rollback()
        raise AppError(409, "CONFLICT", "Slot number already exists in this area")
    audit.log(db, admin.id, "SLOT_CREATE", "Slot", slot.id, {"number": slot.number})
    db.commit()
    return slot_out(slot, set())


@router.patch("/slots/{slot_id}", response_model=SlotOut)
def update_slot(slot_id: int, data: SlotUpdate, db: Session = Depends(get_db), admin: User = Depends(admin_only)):
    slot = db.get(Slot, slot_id, with_for_update=True)
    if slot is None:
        raise AppError(404, "NOT_FOUND", "Slot not found")
    ch = data.model_dump(exclude_unset=True)
    if ch.get("status") == SlotStatus.OUT_OF_SERVICE:
        if slot.status == SlotStatus.OCCUPIED or db.query(Reservation).filter(
                Reservation.slot_id == slot.id, Reservation.status == ReservationStatus.ACTIVE).first():
            raise AppError(409, "CONFLICT", "Slot has an active parking record or reservation")
    elif ch.get("status") == SlotStatus.AVAILABLE and slot.status == SlotStatus.OCCUPIED:
        raise AppError(409, "CONFLICT", "Slot is occupied")
    if ch.get("vehicle_type") and slot.status == SlotStatus.OCCUPIED:
        raise AppError(409, "CONFLICT", "Slot is occupied")
    for k, v in ch.items():
        if v is not None:
            setattr(slot, k, v)
    try:
        db.flush()
    except IntegrityError:
        db.rollback()
        raise AppError(409, "CONFLICT", "Slot number already exists in this area")
    audit.log(db, admin.id, "SLOT_UPDATE", "Slot", slot.id, ch)
    db.commit()
    return slot_out(slot, reserved_slot_ids(db))


@router.get("/slots/available", response_model=list[SlotOut])
def available_slots(vehicle_type: str | None = None, area_id: int | None = None,
                    start_time: str | None = None, end_time: str | None = None,
                    db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    """Slots that can be used now (or, with start/end, bookable for that window)."""
    from ..schemas import _to_naive_utc
    expire_stale(db)
    q = db.query(Slot).join(ParkingArea).filter(ParkingArea.is_active.is_(True),
                                                Slot.status != SlotStatus.OUT_OF_SERVICE)
    if vehicle_type:
        q = q.filter(Slot.vehicle_type == vehicle_type)
    if area_id:
        q = q.filter(Slot.area_id == area_id)
    reserved = reserved_slot_ids(db)
    out = []
    window = None
    if start_time and end_time:
        try:
            window = (_to_naive_utc(start_time), _to_naive_utc(end_time))
        except ValueError:
            raise AppError(422, "VALIDATION", "Invalid date format")
    for s in q.order_by(Slot.id).all():
        if window:
            if overlapping(db, s.id, *window).first() or (s.status == SlotStatus.OCCUPIED and window[0] <= _now_plus()):
                continue
        elif s.status != SlotStatus.AVAILABLE or s.id in reserved:
            continue
        out.append(slot_out(s, reserved))
    return out


def _now_plus():
    from datetime import timedelta
    from ..models import utcnow
    return utcnow() + timedelta(minutes=30)


@router.get("/availability")
def availability(db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    expire_stale(db)
    reserved = reserved_slot_ids(db)
    result = []
    for a in db.query(ParkingArea).filter(ParkingArea.is_active.is_(True)).order_by(ParkingArea.id).all():
        statuses, free_by_type = Counter(), Counter()
        for s in a.slots:
            st = slot_out(s, reserved)["status"]
            statuses[st] += 1
            if st == SlotStatus.AVAILABLE:
                free_by_type[s.vehicle_type] += 1
        total = len(a.slots)
        result.append({"area_id": a.id, "area_name": a.name, "total_slots": total,
                       "available": statuses["AVAILABLE"], "occupied": statuses["OCCUPIED"],
                       "reserved": statuses["RESERVED"], "out_of_service": statuses["OUT_OF_SERVICE"],
                       "available_by_type": dict(free_by_type)})
    return result

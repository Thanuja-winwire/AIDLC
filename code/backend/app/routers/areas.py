from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import (
    ParkingArea,
    ParkingRecord,
    RecordStatus,
    Reservation,
    ReservationStatus,
    Slot,
    SlotStatus,
    User,
    VehicleType,
)
from ..schemas import (
    AreaAvailability,
    AreaCreate,
    AreaOut,
    AreaUpdate,
    SlotCreate,
    SlotOut,
    SlotUpdate,
)
from ..security import admin_only, any_user
from ..services.audit import log_audit
from ..services.reservations import effective_status, expire_stale, reserved_slot_ids

router = APIRouter(tags=["areas"])


def _active_slot_count(db: Session, area_id: int) -> int:
    return db.scalar(
        select(func.count(Slot.id)).where(Slot.area_id == area_id, Slot.is_active.is_(True))
    )


def _slot_in_use(db: Session, slot_id: int) -> bool:
    rec = db.scalar(
        select(ParkingRecord.id).where(
            ParkingRecord.slot_id == slot_id, ParkingRecord.status == RecordStatus.ACTIVE
        )
    )
    res = db.scalar(
        select(Reservation.id).where(
            Reservation.slot_id == slot_id, Reservation.status == ReservationStatus.ACTIVE
        )
    )
    return bool(rec or res)


# ---- Areas ----
@router.get("/areas", response_model=list[AreaOut])
def list_areas(db: Session = Depends(get_db), _: User = Depends(any_user)):
    return db.scalars(select(ParkingArea).order_by(ParkingArea.name)).all()


@router.post("/areas", response_model=AreaOut, status_code=201)
def create_area(data: AreaCreate, db: Session = Depends(get_db), admin: User = Depends(admin_only)):
    area = ParkingArea(name=data.name.strip(), location=data.location, capacity=data.capacity)
    area.supported_vehicle_types = data.supported_vehicle_types
    db.add(area)
    try:
        db.flush()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "Area name already exists")
    log_audit(db, admin.id, "AREA_CREATE", "ParkingArea", area.id, {"name": area.name})
    db.commit()
    return area


@router.patch("/areas/{area_id}", response_model=AreaOut)
def update_area(
    area_id: int, data: AreaUpdate, db: Session = Depends(get_db), admin: User = Depends(admin_only)
):
    area = db.get(ParkingArea, area_id)
    if area is None:
        raise HTTPException(404, "Area not found")
    changes = data.model_dump(exclude_unset=True)
    if "capacity" in changes and changes["capacity"] < _active_slot_count(db, area.id):
        raise HTTPException(409, "Capacity is lower than the number of slots")
    types = changes.pop("supported_vehicle_types", None)
    for key, value in changes.items():
        setattr(area, key, value.strip() if isinstance(value, str) else value)
    if types is not None:
        area.supported_vehicle_types = types
    try:
        db.flush()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "Area name already exists")
    log_audit(db, admin.id, "AREA_UPDATE", "ParkingArea", area.id, changes)
    db.commit()
    return area


# ---- Slots ----
@router.get("/areas/{area_id}/slots", response_model=list[SlotOut])
def list_slots(
    area_id: int,
    vehicle_type: VehicleType | None = None,
    only_available: bool = False,
    db: Session = Depends(get_db),
    _: User = Depends(any_user),
):
    expire_stale(db)
    q = select(Slot).where(Slot.area_id == area_id, Slot.is_active.is_(True)).order_by(Slot.number)
    if vehicle_type:
        q = q.where(Slot.vehicle_type == vehicle_type)
    slots = db.scalars(q).all()
    reserved = reserved_slot_ids(db)
    out = []
    for s in slots:
        status = effective_status(s, reserved)
        if only_available and status != SlotStatus.AVAILABLE:
            continue
        item = SlotOut.model_validate(s)
        item.status = status
        out.append(item)
    return out


@router.post("/areas/{area_id}/slots", response_model=SlotOut, status_code=201)
def create_slot(
    area_id: int, data: SlotCreate, db: Session = Depends(get_db), admin: User = Depends(admin_only)
):
    area = db.get(ParkingArea, area_id)
    if area is None:
        raise HTTPException(404, "Area not found")
    if data.vehicle_type.value not in area.supported_vehicle_types:
        raise HTTPException(422, "Vehicle type is not supported by this area")
    if _active_slot_count(db, area.id) >= area.capacity:  # BR-8
        raise HTTPException(409, "Area capacity reached")
    slot = Slot(area_id=area.id, number=data.number.strip(), vehicle_type=data.vehicle_type)
    db.add(slot)
    try:
        db.flush()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "Slot number already exists in this area")
    log_audit(db, admin.id, "SLOT_CREATE", "Slot", slot.id, {"area_id": area.id, "number": slot.number})
    db.commit()
    return slot


@router.patch("/slots/{slot_id}", response_model=SlotOut)
def update_slot(
    slot_id: int, data: SlotUpdate, db: Session = Depends(get_db), admin: User = Depends(admin_only)
):
    slot = db.get(Slot, slot_id)
    if slot is None:
        raise HTTPException(404, "Slot not found")
    changes = data.model_dump(exclude_unset=True)
    new_status = changes.get("status")
    if new_status is not None and new_status not in (SlotStatus.AVAILABLE, SlotStatus.OUT_OF_SERVICE):
        raise HTTPException(422, "Status can only be set to AVAILABLE or OUT_OF_SERVICE")
    if (new_status == SlotStatus.OUT_OF_SERVICE or changes.get("is_active") is False) and _slot_in_use(
        db, slot.id
    ):  # BR-9
        raise HTTPException(409, "Slot has an active record or reservation")
    if slot.status == SlotStatus.OCCUPIED and new_status is not None:
        raise HTTPException(409, "Slot is occupied")
    for key, value in changes.items():
        setattr(slot, key, value.strip() if isinstance(value, str) else value)
    try:
        db.flush()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "Slot number already exists in this area")
    log_audit(db, admin.id, "SLOT_UPDATE", "Slot", slot.id, {k: getattr(v, "value", v) for k, v in changes.items()})
    db.commit()
    return slot


# ---- Availability (US-13) ----
@router.get("/availability", response_model=list[AreaAvailability])
def availability(db: Session = Depends(get_db), _: User = Depends(any_user)):
    expire_stale(db)
    reserved = reserved_slot_ids(db)
    areas = db.scalars(select(ParkingArea).where(ParkingArea.is_active.is_(True)).order_by(ParkingArea.name)).all()
    result = []
    for area in areas:
        slots = db.scalars(select(Slot).where(Slot.area_id == area.id, Slot.is_active.is_(True))).all()
        counts = {s: 0 for s in SlotStatus}
        by_type: dict[str, int] = {t.value: 0 for t in VehicleType}
        for slot in slots:
            st = effective_status(slot, reserved)
            counts[st] += 1
            if st == SlotStatus.AVAILABLE:
                by_type[slot.vehicle_type.value] += 1
        result.append(
            AreaAvailability(
                area_id=area.id,
                area_name=area.name,
                total=len(slots),
                available=counts[SlotStatus.AVAILABLE],
                occupied=counts[SlotStatus.OCCUPIED],
                reserved=counts[SlotStatus.RESERVED],
                out_of_service=counts[SlotStatus.OUT_OF_SERVICE],
                by_vehicle_type=by_type,
            )
        )
    return result

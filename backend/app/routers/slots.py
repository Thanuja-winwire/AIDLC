from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import TimeSlot, User
from ..schemas import SlotCreate, SlotOut, SlotUpdate
from ..security import get_current_user, require_roles

router = APIRouter(prefix="/slots", tags=["slots"])


@router.get("", response_model=list[SlotOut])
def list_slots(
    active_only: bool = False,
    db: Session = Depends(get_db),
    _user: User = Depends(get_current_user),
):
    query = db.query(TimeSlot)
    if active_only:
        query = query.filter(TimeSlot.is_active.is_(True))
    return query.order_by(TimeSlot.start_time, TimeSlot.id).all()


@router.post("", response_model=SlotOut, status_code=201)
def create_slot(
    body: SlotCreate,
    db: Session = Depends(get_db),
    _admin: User = Depends(require_roles("admin")),
):
    slot = TimeSlot(label=body.label, start_time=body.start_time, end_time=body.end_time, is_active=True)
    db.add(slot)
    db.commit()
    db.refresh(slot)
    return slot


@router.patch("/{slot_id}", response_model=SlotOut)
def update_slot(
    slot_id: int,
    body: SlotUpdate,
    db: Session = Depends(get_db),
    _admin: User = Depends(require_roles("admin")),
):
    """Edit or (de)activate a slot. Orders reference slots by id, so deactivating never alters them (BR-C2)."""
    slot = db.get(TimeSlot, slot_id)
    if slot is None:
        raise HTTPException(status_code=404, detail="Slot not found")
    data = body.model_dump(exclude_unset=True)
    if data.get("label") is not None:
        data["label"] = data["label"].strip()
        if not data["label"]:
            raise HTTPException(status_code=422, detail="Label is required")
    for key, value in data.items():
        if value is not None:
            setattr(slot, key, value)
    if slot.end_time <= slot.start_time:  # BR-C3
        db.rollback()
        raise HTTPException(status_code=422, detail="end_time must be after start_time")
    db.commit()
    db.refresh(slot)
    return slot

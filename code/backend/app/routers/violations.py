from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Role, User, Vehicle, Violation, ViolationStatus, ParkingRecord, utcnow
from ..schemas import ViolationCreate, ViolationOut, ViolationStatusIn
from ..security import any_user, staff_only
from ..services.audit import log_audit

router = APIRouter(prefix="/violations", tags=["violations"])


@router.post("", response_model=ViolationOut, status_code=201)
def create(data: ViolationCreate, db: Session = Depends(get_db), user: User = Depends(staff_only)):
    vehicle = db.scalar(select(Vehicle).where(Vehicle.plate == data.plate))
    if vehicle is None:  # BR-26: vehicle required
        raise HTTPException(404, "Vehicle not found")
    if data.parking_record_id is not None:
        rec = db.get(ParkingRecord, data.parking_record_id)
        if rec is None or rec.vehicle_id != vehicle.id:
            raise HTTPException(422, "Parking record does not belong to this vehicle")
    v = Violation(
        vehicle_id=vehicle.id,
        parking_record_id=data.parking_record_id,
        violation_type=data.violation_type,
        notes=data.notes,
        fine_amount=data.fine_amount,
        issued_by=user.id,
    )
    db.add(v)
    db.flush()
    log_audit(db, user.id, "VIOLATION_CREATE", "Violation", v.id, {"plate": vehicle.plate, "fine": data.fine_amount})
    db.commit()
    return v


@router.get("", response_model=list[ViolationOut])
def list_violations(
    status: ViolationStatus | None = None, db: Session = Depends(get_db), user: User = Depends(any_user)
):
    q = select(Violation).join(Vehicle, Vehicle.id == Violation.vehicle_id).order_by(Violation.id.desc())
    if user.role == Role.CUSTOMER:
        q = q.where(Vehicle.owner_id == user.id)  # BR-2
    if status:
        q = q.where(Violation.status == status)
    return db.scalars(q.limit(200)).all()


@router.post("/{violation_id}/status", response_model=ViolationOut)
def change_status(
    violation_id: int, data: ViolationStatusIn, db: Session = Depends(get_db), user: User = Depends(staff_only)
):
    v = db.get(Violation, violation_id)
    if v is None:
        raise HTTPException(404, "Violation not found")
    if v.status != ViolationStatus.OPEN or data.status == ViolationStatus.OPEN:  # BR-27
        raise HTTPException(409, "Only OPEN violations can move to PAID or WAIVED")
    if data.status == ViolationStatus.WAIVED:
        if user.role != Role.ADMIN:
            raise HTTPException(403, "Only an admin can waive a violation")
        if not data.notes.strip():
            raise HTTPException(422, "A note is required to waive a violation")
        v.notes = f"{v.notes}\nWaived: {data.notes.strip()}".strip()
    v.status = data.status
    v.resolved_by = user.id
    v.resolved_at = utcnow()
    log_audit(db, user.id, "VIOLATION_STATUS", "Violation", v.id, {"status": data.status.value})
    db.commit()
    return v

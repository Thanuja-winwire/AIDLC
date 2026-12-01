from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Role, User, Vehicle, Violation, ViolationStatus, utcnow
from ..schemas import ViolationIn, ViolationOut, WaiveIn
from ..security import get_current_user, require_roles
from ..services import AppError, audit
from ..services.parking import find_or_create_vehicle

router = APIRouter(prefix="/violations", tags=["violations"])
staff = require_roles(Role.ADMIN, Role.ATTENDANT)


def violation_out(v: Violation) -> dict:
    return {"id": v.id, "vehicle_id": v.vehicle_id, "plate": v.vehicle.plate,
            "parking_record_id": v.parking_record_id, "violation_type": v.violation_type, "notes": v.notes,
            "fine_amount": v.fine_amount, "status": v.status, "issued_by": v.issued_by,
            "resolved_by": v.resolved_by, "resolved_at": v.resolved_at, "created_at": v.created_at}


def _open_violation(db: Session, violation_id: int) -> Violation:
    v = db.get(Violation, violation_id, with_for_update=True)
    if v is None:
        raise AppError(404, "NOT_FOUND", "Violation not found")
    if v.status != ViolationStatus.OPEN:  # BR-27
        raise AppError(409, "CONFLICT", "Only open violations can change status")
    return v


@router.post("", response_model=ViolationOut, status_code=201)
def create(data: ViolationIn, db: Session = Depends(get_db), user: User = Depends(staff)):
    vehicle = find_or_create_vehicle(db, data.plate, data.vehicle_type)
    v = Violation(vehicle_id=vehicle.id, parking_record_id=data.parking_record_id,
                  violation_type=data.violation_type, notes=data.notes, fine_amount=data.fine_amount,
                  status=ViolationStatus.OPEN, issued_by=user.id)
    db.add(v)
    db.flush()
    audit.log(db, user.id, "VIOLATION_CREATE", "Violation", v.id,
              {"plate": vehicle.plate, "type": v.violation_type, "fine": str(v.fine_amount)})
    db.commit()
    return violation_out(v)


@router.get("", response_model=list[ViolationOut])
def list_violations(status: str | None = None, db: Session = Depends(get_db),
                    user: User = Depends(get_current_user)):
    q = db.query(Violation).join(Vehicle, Violation.vehicle_id == Vehicle.id)
    if user.role == Role.CUSTOMER:
        q = q.filter(Vehicle.owner_id == user.id)
    if status:
        q = q.filter(Violation.status == status)
    return [violation_out(v) for v in q.order_by(Violation.id.desc()).limit(300).all()]


@router.post("/{violation_id}/pay", response_model=ViolationOut)
def mark_paid(violation_id: int, db: Session = Depends(get_db), user: User = Depends(staff)):
    v = _open_violation(db, violation_id)
    v.status, v.resolved_by, v.resolved_at = ViolationStatus.PAID, user.id, utcnow()
    audit.log(db, user.id, "VIOLATION_PAID", "Violation", v.id)
    db.commit()
    return violation_out(v)


@router.post("/{violation_id}/waive", response_model=ViolationOut)
def waive(violation_id: int, data: WaiveIn, db: Session = Depends(get_db),
          user: User = Depends(require_roles(Role.ADMIN))):
    v = _open_violation(db, violation_id)
    v.status, v.resolved_by, v.resolved_at = ViolationStatus.WAIVED, user.id, utcnow()
    v.notes = (v.notes + "\n" if v.notes else "") + f"Waived: {data.notes}"
    audit.log(db, user.id, "VIOLATION_WAIVED", "Violation", v.id, {"note": data.notes})
    db.commit()
    return violation_out(v)

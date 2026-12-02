from typing import Optional

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.deps import get_current_user, get_db, require_admin, require_staff
from app.models import User, ViolationStatus
from app.schemas import PaymentCreate, PaymentOut, ViolationCreate, ViolationOut
from app.services import violation_service as svc

router = APIRouter(prefix="/violations", tags=["violations"])


@router.get("", response_model=list[ViolationOut])
def list_violations(
    status: Optional[ViolationStatus] = None, vehicle_id: Optional[int] = None,
    db: Session = Depends(get_db), user: User = Depends(get_current_user),
):
    return [svc.to_out(v) for v in svc.list_violations(db, user, status, vehicle_id)]


@router.post("", response_model=ViolationOut, status_code=201)
def log_violation(data: ViolationCreate, db: Session = Depends(get_db), user: User = Depends(require_staff)):
    return svc.to_out(svc.log(db, user, data))


@router.post("/{violation_id}/payments", response_model=PaymentOut, status_code=201)
def pay_violation(
    violation_id: int, data: PaymentCreate, db: Session = Depends(get_db),
    user: User = Depends(require_staff),
):
    return svc.pay(db, user, violation_id, data)


@router.post("/{violation_id}/waive", response_model=ViolationOut)
def waive_violation(violation_id: int, db: Session = Depends(get_db), _: User = Depends(require_admin)):
    return svc.to_out(svc.waive(db, violation_id))

from typing import Optional

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.deps import get_current_user, get_db, require_staff
from app.models import User
from app.schemas import EntryRequest, PaymentCreate, PaymentOut, SessionOut
from app.services import billing_service, parking_service as svc

router = APIRouter(prefix="/sessions", tags=["sessions"])


@router.get("", response_model=list[SessionOut])
def list_sessions(
    active: Optional[bool] = None, unpaid: Optional[bool] = None,
    vehicle_id: Optional[int] = None, db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    return [svc.to_out(s) for s in svc.list_sessions(db, user, active, unpaid, vehicle_id)]


@router.get("/{session_id}", response_model=SessionOut)
def get_session(
    session_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)
):
    return svc.to_out(svc.get_session(db, user, session_id))


@router.post("/entry", response_model=SessionOut, status_code=201)
def record_entry(data: EntryRequest, db: Session = Depends(get_db), user: User = Depends(require_staff)):
    return svc.to_out(svc.record_entry(db, user, data))


@router.post("/{session_id}/exit", response_model=SessionOut)
def record_exit(session_id: int, db: Session = Depends(get_db), user: User = Depends(require_staff)):
    return svc.to_out(svc.record_exit(db, user, session_id))


@router.post("/{session_id}/payments", response_model=PaymentOut, status_code=201)
def pay_session(
    session_id: int, data: PaymentCreate, db: Session = Depends(get_db),
    user: User = Depends(require_staff),
):
    return billing_service.pay_session(db, user, session_id, data)

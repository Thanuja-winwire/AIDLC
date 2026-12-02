from typing import Optional

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.deps import get_current_user, get_db
from app.models import ReservationStatus, User
from app.schemas import ReservationCreate, ReservationOut
from app.services import reservation_service as svc

router = APIRouter(prefix="/reservations", tags=["reservations"])


@router.get("", response_model=list[ReservationOut])
def list_reservations(
    status: Optional[ReservationStatus] = None, vehicle_id: Optional[int] = None,
    db: Session = Depends(get_db), user: User = Depends(get_current_user),
):
    return [svc.to_out(r) for r in svc.list_reservations(db, user, status, vehicle_id)]


@router.post("", response_model=ReservationOut, status_code=201)
def create_reservation(
    data: ReservationCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)
):
    return svc.to_out(svc.create(db, user, data))


@router.post("/{reservation_id}/cancel", response_model=ReservationOut)
def cancel_reservation(
    reservation_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)
):
    return svc.to_out(svc.cancel(db, user, reservation_id))

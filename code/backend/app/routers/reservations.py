from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Reservation, ReservationStatus, Role, User
from ..schemas import ReservationCreate, ReservationOut
from ..security import any_user, customer_only
from ..services import reservations as svc

router = APIRouter(prefix="/reservations", tags=["reservations"])


@router.post("", response_model=ReservationOut, status_code=201)
def create(data: ReservationCreate, db: Session = Depends(get_db), user: User = Depends(customer_only)):
    return svc.create_reservation(db, user, data.vehicle_id, data.slot_id, data.start_time, data.end_time)


@router.get("", response_model=list[ReservationOut])
def list_reservations(
    status: ReservationStatus | None = None, db: Session = Depends(get_db), user: User = Depends(any_user)
):
    svc.expire_stale(db)
    db.commit()
    q = select(Reservation).order_by(Reservation.start_time.desc())
    if user.role == Role.CUSTOMER:
        q = q.where(Reservation.customer_id == user.id)
    if status:
        q = q.where(Reservation.status == status)
    return db.scalars(q.limit(200)).all()


@router.post("/{reservation_id}/cancel", response_model=ReservationOut)
def cancel(reservation_id: int, db: Session = Depends(get_db), user: User = Depends(any_user)):
    return svc.cancel_reservation(db, user, reservation_id)

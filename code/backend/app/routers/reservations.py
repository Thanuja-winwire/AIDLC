from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Reservation, Role, User
from ..schemas import ReservationIn, ReservationOut
from ..security import get_current_user, require_roles
from ..services import reservations as svc

router = APIRouter(prefix="/reservations", tags=["reservations"])


@router.post("", response_model=ReservationOut, status_code=201)
def create(data: ReservationIn, db: Session = Depends(get_db), user: User = Depends(require_roles(Role.CUSTOMER))):
    return svc.reservation_out(svc.create_reservation(db, user, data))


@router.get("", response_model=list[ReservationOut])
def list_reservations(status: str | None = None, db: Session = Depends(get_db),
                      user: User = Depends(get_current_user)):
    svc.expire_stale(db)
    q = db.query(Reservation)
    if user.role == Role.CUSTOMER:
        q = q.filter(Reservation.customer_id == user.id)
    if status:
        q = q.filter(Reservation.status == status)
    return [svc.reservation_out(r) for r in q.order_by(Reservation.start_time.desc()).limit(300).all()]


@router.post("/{reservation_id}/cancel", response_model=ReservationOut)
def cancel(reservation_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return svc.reservation_out(svc.cancel_reservation(db, user, reservation_id))

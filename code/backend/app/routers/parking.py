from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import ParkingRecord, Payment, RecordStatus, Role, User, Vehicle
from ..schemas import EntryIn, ExitIn, PaymentIn, PaymentOut, RecordOut
from ..security import any_user, staff_only
from ..services import parking as svc

router = APIRouter(prefix="/parking", tags=["parking"])


@router.post("/entry", response_model=RecordOut, status_code=201)
def entry(data: EntryIn, db: Session = Depends(get_db), user: User = Depends(staff_only)):
    return svc.record_entry(db, user, data.plate, data.vehicle_type, data.slot_id, data.reservation_id)


@router.get("/active", response_model=list[RecordOut])
def active(db: Session = Depends(get_db), _: User = Depends(staff_only)):
    q = select(ParkingRecord).where(ParkingRecord.status == RecordStatus.ACTIVE).order_by(ParkingRecord.entry_time)
    return db.scalars(q).all()


@router.get("/records", response_model=list[RecordOut])
def records(plate: str | None = None, db: Session = Depends(get_db), user: User = Depends(any_user)):
    q = select(ParkingRecord).join(Vehicle, Vehicle.id == ParkingRecord.vehicle_id)
    if user.role == Role.CUSTOMER:
        q = q.where(Vehicle.owner_id == user.id)  # BR-2
    if plate:
        q = q.where(Vehicle.plate.contains(plate.replace(" ", "").replace("-", "").upper()))
    return db.scalars(q.order_by(ParkingRecord.entry_time.desc()).limit(200)).all()


def _get_visible(db: Session, user: User, record_id: int) -> ParkingRecord:
    record = db.get(ParkingRecord, record_id)
    if record is None or (user.role == Role.CUSTOMER and record.vehicle.owner_id != user.id):
        raise HTTPException(404, "Parking record not found")
    return record


@router.get("/records/{record_id}", response_model=RecordOut)
def record_detail(record_id: int, db: Session = Depends(get_db), user: User = Depends(any_user)):
    return _get_visible(db, user, record_id)


@router.get("/records/{record_id}/payments", response_model=list[PaymentOut])
def record_payments(record_id: int, db: Session = Depends(get_db), user: User = Depends(any_user)):
    record = _get_visible(db, user, record_id)
    return db.scalars(select(Payment).where(Payment.parking_record_id == record.id).order_by(Payment.id)).all()


@router.post("/{record_id}/exit", response_model=RecordOut)
def exit_(record_id: int, data: ExitIn, db: Session = Depends(get_db), user: User = Depends(staff_only)):
    return svc.record_exit(
        db, user, record_id, data.confirm_unpaid, data.payment_amount, data.payment_method, data.reference
    )


@router.post("/{record_id}/payments", response_model=PaymentOut, status_code=201)
def pay(record_id: int, data: PaymentIn, db: Session = Depends(get_db), user: User = Depends(staff_only)):
    return svc.record_payment(db, user, record_id, data.amount, data.method, data.reference)

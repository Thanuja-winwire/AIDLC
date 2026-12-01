from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import ParkingRecord, RecordStatus, Role, User, Vehicle
from ..schemas import EntryIn, ExitIn, FeePreviewOut, PaymentIn, RecordOut
from ..security import get_current_user, require_roles
from ..services import AppError, normalize_plate
from ..services import parking as svc

router = APIRouter(prefix="/parking", tags=["parking"])
staff = require_roles(Role.ADMIN, Role.ATTENDANT)


def _load(db: Session, user: User, record_id: int) -> ParkingRecord:
    r = db.get(ParkingRecord, record_id)
    if r is None or (user.role == Role.CUSTOMER and r.vehicle.owner_id != user.id):  # BR-2
        raise AppError(404, "NOT_FOUND", "Parking record not found")
    return r


@router.post("/entries", response_model=RecordOut, status_code=201)
def entry(data: EntryIn, db: Session = Depends(get_db), user: User = Depends(staff)):
    return svc.record_out(svc.enter(db, user, data))


@router.get("/records", response_model=list[RecordOut])
def list_records(status: str | None = None, plate: str | None = None, unpaid: bool = False,
                 db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    q = db.query(ParkingRecord).join(Vehicle, ParkingRecord.vehicle_id == Vehicle.id)
    if user.role == Role.CUSTOMER:
        q = q.filter(Vehicle.owner_id == user.id)
    if status:
        q = q.filter(ParkingRecord.status == status)
    if plate:
        q = q.filter(Vehicle.plate.like(f"%{normalize_plate(plate)}%"))
    if unpaid:
        q = q.filter(ParkingRecord.status == RecordStatus.COMPLETED,
                     ParkingRecord.fee_amount > ParkingRecord.amount_paid)
    return [svc.record_out(r) for r in q.order_by(ParkingRecord.entry_time.desc()).limit(300).all()]


@router.get("/records/{record_id}", response_model=RecordOut)
def get_record(record_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return svc.record_out(_load(db, user, record_id))


@router.get("/records/{record_id}/fee-preview", response_model=FeePreviewOut)
def fee_preview(record_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return svc.fee_preview(db, _load(db, user, record_id))


@router.post("/records/{record_id}/exit", response_model=RecordOut)
def exit_(record_id: int, data: ExitIn, db: Session = Depends(get_db), user: User = Depends(staff)):
    return svc.record_out(svc.exit_vehicle(db, user, record_id, data))


@router.post("/records/{record_id}/payments", response_model=RecordOut, status_code=201)
def pay(record_id: int, data: PaymentIn, db: Session = Depends(get_db), user: User = Depends(staff)):
    return svc.record_out(svc.add_payment(db, user, record_id, data))

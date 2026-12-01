from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Role, Tariff, User, VEHICLE_TYPES, utcnow
from ..schemas import TariffIn, TariffOut
from ..security import get_current_user, require_roles
from ..services import AppError, audit

router = APIRouter(prefix="/tariffs", tags=["tariffs"])


@router.get("", response_model=list[TariffOut])
def list_tariffs(db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    return db.query(Tariff).filter(Tariff.is_active.is_(True)).order_by(Tariff.vehicle_type).all()


@router.put("/{vehicle_type}", response_model=TariffOut)
def set_tariff(vehicle_type: str, data: TariffIn, db: Session = Depends(get_db),
               admin: User = Depends(require_roles(Role.ADMIN))):
    vehicle_type = vehicle_type.upper()
    if vehicle_type not in VEHICLE_TYPES:
        raise AppError(404, "NOT_FOUND", "Unknown vehicle type")
    if data.daily_max < data.first_hour_rate:  # BR-22
        raise AppError(422, "VALIDATION", "Daily max must be at least the first hour rate")
    old = db.query(Tariff).filter(Tariff.vehicle_type == vehicle_type, Tariff.is_active.is_(True)).first()
    if old:
        old.is_active = False
    new = Tariff(vehicle_type=vehicle_type, first_hour_rate=data.first_hour_rate,
                 additional_hour_rate=data.additional_hour_rate, daily_max=data.daily_max,
                 is_active=True, effective_from=utcnow())
    db.add(new)
    db.flush()
    audit.log(db, admin.id, "TARIFF_CHANGE", "Tariff", new.id,
              {"vehicle_type": vehicle_type, "first_hour_rate": str(data.first_hour_rate),
               "additional_hour_rate": str(data.additional_hour_rate), "daily_max": str(data.daily_max),
               "previous_id": old.id if old else None})
    db.commit()
    return new

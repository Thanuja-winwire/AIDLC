from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select, update
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Tariff, User, utcnow
from ..schemas import TariffIn, TariffOut
from ..security import admin_only, staff_only
from ..services.audit import log_audit

router = APIRouter(prefix="/tariffs", tags=["tariffs"])


@router.get("", response_model=list[TariffOut])
def list_tariffs(active_only: bool = True, db: Session = Depends(get_db), _: User = Depends(staff_only)):
    q = select(Tariff).order_by(Tariff.vehicle_type, Tariff.id.desc())
    if active_only:
        q = q.where(Tariff.is_active.is_(True))
    return db.scalars(q).all()


@router.put("", response_model=TariffOut)
def set_tariff(data: TariffIn, db: Session = Depends(get_db), admin: User = Depends(admin_only)):
    """BR-22: exactly one ACTIVE tariff per type; the previous one is retired, never edited."""
    if data.daily_max < data.first_hour_rate:
        raise HTTPException(422, "daily_max must be >= first_hour_rate")
    db.execute(
        update(Tariff).where(Tariff.vehicle_type == data.vehicle_type, Tariff.is_active.is_(True)).values(is_active=False)
    )
    tariff = Tariff(
        vehicle_type=data.vehicle_type,
        first_hour_rate=data.first_hour_rate,
        additional_hour_rate=data.additional_hour_rate,
        daily_max=data.daily_max,
        effective_from=utcnow(),
    )
    db.add(tariff)
    db.flush()
    log_audit(
        db, admin.id, "TARIFF_CHANGE", "Tariff", tariff.id,
        {
            "vehicle_type": data.vehicle_type.value,
            "first_hour_rate": data.first_hour_rate,
            "additional_hour_rate": data.additional_hour_rate,
            "daily_max": data.daily_max,
        },
    )
    db.commit()
    return tariff

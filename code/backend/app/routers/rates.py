from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.deps import get_current_user, get_db, require_admin
from app.models import User, VehicleType
from app.schemas import RateOut, RateUpdate
from app.services import billing_service as svc

router = APIRouter(prefix="/rates", tags=["rates"])


@router.get("", response_model=list[RateOut])
def list_rates(db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    return svc.list_rates(db)


@router.put("/{vehicle_type}", response_model=RateOut)
def set_rate(
    vehicle_type: VehicleType, data: RateUpdate, db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    return svc.set_rate(db, vehicle_type, data)

from datetime import datetime, timezone

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.deps import get_db, require_admin, require_staff
from app.models import User
from app.schemas import OccupancyOut, RangeReportRow
from app.services import report_service as svc

router = APIRouter(prefix="/reports", tags=["reports"])


def _naive(v: datetime) -> datetime:
    return v.astimezone(timezone.utc).replace(tzinfo=None) if v.tzinfo else v


@router.get("/occupancy", response_model=list[OccupancyOut])
def occupancy(db: Session = Depends(get_db), _: User = Depends(require_staff)):
    return svc.occupancy(db)


@router.get("/range", response_model=list[RangeReportRow])
def range_report(
    date_from: datetime, date_to: datetime, db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    return svc.range_report(db, _naive(date_from), _naive(date_to))

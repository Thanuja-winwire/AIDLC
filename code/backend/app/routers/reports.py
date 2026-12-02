from datetime import date
from typing import List, Optional

from fastapi import APIRouter, Depends, Response
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User
from app.schemas import BreakdownRow, SummaryOut
from app.security import get_current_user, require_admin
from app.services import reports as service

router = APIRouter(prefix="/api/reports", tags=["reports"])


@router.get("/summary", response_model=SummaryOut)
def summary(
    date_from: Optional[date] = None,
    date_to: Optional[date] = None,
    executive_id: Optional[int] = None,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return service.summary(db, user, date_from, date_to, executive_id)


@router.get("/breakdown", response_model=List[BreakdownRow])
def breakdown(
    date_from: Optional[date] = None,
    date_to: Optional[date] = None,
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return service.breakdown(db, date_from, date_to)


@router.get("/export")
def export(
    date_from: Optional[date] = None,
    date_to: Optional[date] = None,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    content = service.export_csv(db, user, date_from, date_to)
    return Response(
        content=content,
        media_type="text/csv",
        headers={"Content-Disposition": 'attachment; filename="sales-report.csv"'},
    )

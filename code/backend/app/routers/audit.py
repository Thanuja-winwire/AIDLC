from datetime import date, datetime, timedelta

from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import AuditLog, User
from ..schemas import AuditOut
from ..security import admin_only

router = APIRouter(prefix="/audit", tags=["audit"])


@router.get("", response_model=list[AuditOut])
def list_audit(
    actor_id: int | None = None,
    action: str | None = Query(None, max_length=40),
    date_from: date | None = Query(None, alias="from"),
    date_to: date | None = Query(None, alias="to"),
    limit: int = Query(100, ge=1, le=500),
    db: Session = Depends(get_db),
    _: User = Depends(admin_only),
):
    q = select(AuditLog).order_by(AuditLog.id.desc())
    if actor_id is not None:
        q = q.where(AuditLog.actor_id == actor_id)
    if action:
        q = q.where(AuditLog.action == action.upper())
    if date_from:
        q = q.where(AuditLog.timestamp >= datetime.combine(date_from, datetime.min.time()))
    if date_to:
        q = q.where(AuditLog.timestamp < datetime.combine(date_to + timedelta(days=1), datetime.min.time()))
    return db.scalars(q.limit(limit)).all()

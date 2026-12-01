from datetime import date, datetime, timedelta

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import AuditLog, Role, User
from ..schemas import AuditOut
from ..security import require_roles

router = APIRouter(prefix="/audit", tags=["audit"])


@router.get("", response_model=list[AuditOut])
def list_audit(actor_id: int | None = None, action: str | None = None, date_from: date | None = None,
               date_to: date | None = None, limit: int = Query(100, ge=1, le=500), offset: int = Query(0, ge=0),
               db: Session = Depends(get_db), _: User = Depends(require_roles(Role.ADMIN))):
    q = db.query(AuditLog)
    if actor_id:
        q = q.filter(AuditLog.actor_id == actor_id)
    if action:
        q = q.filter(AuditLog.action == action)
    if date_from:
        q = q.filter(AuditLog.timestamp >= datetime.combine(date_from, datetime.min.time()))
    if date_to:
        q = q.filter(AuditLog.timestamp < datetime.combine(date_to + timedelta(days=1), datetime.min.time()))
    out = []
    for a in q.order_by(AuditLog.id.desc()).offset(offset).limit(limit).all():
        actor = db.get(User, a.actor_id) if a.actor_id else None
        out.append({"id": a.id, "actor_id": a.actor_id, "actor_email": actor.email if actor else None,
                    "action": a.action, "entity_type": a.entity_type, "entity_id": a.entity_id,
                    "details": a.details, "timestamp": a.timestamp})
    return out

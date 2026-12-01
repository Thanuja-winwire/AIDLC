import uuid
from datetime import datetime

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.core.deps import get_current_user
from app.core.models import Category, RequestStatus, User
from app.history_notifications import service
from app.history_notifications.schemas import HistoryOut, NotificationList, NotificationOut

router = APIRouter(prefix="/history", tags=["history"])
notifications_router = APIRouter(prefix="/notifications", tags=["notifications"])


@router.get("", response_model=list[HistoryOut])
def history(
    final_status: RequestStatus | None = None,
    category: Category | None = None,
    date_from: datetime | None = None,
    date_to: datetime | None = None,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return service.list_history(db, user, final_status, category, date_from, date_to)


@notifications_router.get("", response_model=NotificationList)
def notifications(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    unread, items = service.list_notifications(db, user)
    return NotificationList(unread_count=unread, items=[NotificationOut.model_validate(i) for i in items])


@notifications_router.post("/read-all", status_code=204)
def read_all(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    service.mark_all_read(db, user)


@notifications_router.post("/{notification_id}/read", status_code=204)
def read_one(notification_id: uuid.UUID, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    service.mark_read(db, user, notification_id)

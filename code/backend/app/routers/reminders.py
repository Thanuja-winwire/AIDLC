from typing import Literal, Optional

from fastapi import APIRouter, Depends, Query, Response
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User
from app.schemas import NotificationCount, Page, ReminderCreate, ReminderOut, ReminderUpdate
from app.security import get_current_user
from app.services import reminders as service

router = APIRouter(prefix="/api", tags=["reminders"])


@router.get("/reminders", response_model=Page[ReminderOut])
def list_reminders(
    status: Optional[Literal["pending", "completed"]] = None,
    due: Optional[Literal["today", "overdue", "upcoming"]] = None,
    customer_id: Optional[int] = None,
    lead_id: Optional[int] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return service.list_reminders(db, user, status, due, customer_id, lead_id, page, page_size)


@router.post("/reminders", response_model=ReminderOut, status_code=201)
def create_reminder(body: ReminderCreate, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return service.to_out(service.create_reminder(db, user, body))


@router.patch("/reminders/{reminder_id}", response_model=ReminderOut)
def update_reminder(
    reminder_id: int,
    body: ReminderUpdate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return service.to_out(service.update_reminder(db, user, reminder_id, body))


@router.post("/reminders/{reminder_id}/complete", response_model=ReminderOut)
def complete_reminder(reminder_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return service.to_out(service.complete_reminder(db, user, reminder_id))


@router.delete("/reminders/{reminder_id}", status_code=204, response_class=Response)
def delete_reminder(reminder_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    service.delete_reminder(db, user, reminder_id)
    return Response(status_code=204)


@router.get("/notifications/count", response_model=NotificationCount)
def notifications_count(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return service.notification_count(db, user)

from datetime import timedelta
from typing import Optional

from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.models import Reminder, User, utcnow
from app.schemas import NotificationCount, ReminderCreate, ReminderOut, ReminderUpdate
from app.services import leads as lead_service
from app.services import paginate


def _today_bounds():
    start = utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
    return start, start + timedelta(days=1)


def to_out(r: Reminder) -> ReminderOut:
    return ReminderOut(
        id=r.id,
        title=r.title,
        note=r.note,
        due_at=r.due_at,
        status=r.status,
        completed_at=r.completed_at,
        owner_id=r.owner_id,
        customer_id=r.customer_id,
        lead_id=r.lead_id,
        is_overdue=(r.status == "pending" and r.due_at < utcnow()),
    )


def _visible_query(db: Session, user: User):
    return lead_service.restrict_to_visible(db.query(Reminder), Reminder, Reminder.owner_id, user)


def get_visible(db: Session, user: User, reminder_id: int) -> Reminder:
    reminder = _visible_query(db, user).filter(Reminder.id == reminder_id).first()
    if reminder is None:
        raise HTTPException(status_code=404, detail="Reminder not found")
    return reminder


def list_reminders(db: Session, user: User, status, due, customer_id, lead_id, page: int, page_size: int) -> dict:
    query = _visible_query(db, user)
    if status:
        query = query.filter(Reminder.status == status)
    if customer_id is not None:
        query = query.filter(Reminder.customer_id == customer_id)
    if lead_id is not None:
        query = query.filter(Reminder.lead_id == lead_id)
    if due:
        now = utcnow()
        start, end = _today_bounds()
        query = query.filter(Reminder.status == "pending")
        if due == "today":
            query = query.filter(Reminder.due_at >= start, Reminder.due_at < end)
        elif due == "overdue":
            query = query.filter(Reminder.due_at < now)
        elif due == "upcoming":
            query = query.filter(Reminder.due_at >= end)
    query = query.order_by(Reminder.due_at.asc(), Reminder.id.asc())
    return paginate(query, page, page_size, to_out)


def create_reminder(db: Session, user: User, data: ReminderCreate) -> Reminder:
    lead_service.check_target(db, user, data.customer_id, data.lead_id)
    reminder = Reminder(
        title=data.title.strip(),
        note=data.note,
        due_at=data.due_at,
        owner_id=user.id,
        customer_id=data.customer_id,
        lead_id=data.lead_id,
    )
    db.add(reminder)
    db.commit()
    db.refresh(reminder)
    return reminder


def update_reminder(db: Session, user: User, reminder_id: int, data: ReminderUpdate) -> Reminder:
    reminder = get_visible(db, user, reminder_id)
    if reminder.status == "completed":
        raise HTTPException(status_code=400, detail="Completed reminders cannot be edited")
    # Read the validated attribute values (datetimes), not model_dump(), whose
    # serializer would turn due_at into an ISO string that SQLite rejects.
    values = {key: getattr(data, key) for key in data.model_fields_set}
    for required in ("title", "due_at"):
        if required in values and values[required] is None:
            raise HTTPException(status_code=400, detail=f"{required} cannot be empty")
    for key, value in values.items():
        setattr(reminder, key, value)
    db.commit()
    db.refresh(reminder)
    return reminder


def complete_reminder(db: Session, user: User, reminder_id: int) -> Reminder:
    reminder = get_visible(db, user, reminder_id)
    if reminder.status != "completed":
        reminder.status = "completed"
        reminder.completed_at = utcnow()
        db.commit()
        db.refresh(reminder)
    return reminder


def delete_reminder(db: Session, user: User, reminder_id: int) -> None:
    reminder = get_visible(db, user, reminder_id)
    db.delete(reminder)
    db.commit()


def own_due(db: Session, user: User, limit: Optional[int] = None) -> dict:
    """The user's own pending reminders: overdue (before now) and due later today. The two never overlap."""
    now = utcnow()
    _, end = _today_bounds()
    base = db.query(Reminder).filter(Reminder.owner_id == user.id, Reminder.status == "pending")
    overdue_q = base.filter(Reminder.due_at < now).order_by(Reminder.due_at.asc())
    today_q = base.filter(Reminder.due_at >= now, Reminder.due_at < end).order_by(Reminder.due_at.asc())
    if limit is not None:
        return {"overdue": overdue_q.limit(limit).all(), "due_today": today_q.limit(limit).all()}
    return {"overdue": overdue_q.all(), "due_today": today_q.all()}


def notification_count(db: Session, user: User) -> NotificationCount:
    due = own_due(db, user)
    overdue, due_today = len(due["overdue"]), len(due["due_today"])
    return NotificationCount(count=overdue + due_today, overdue=overdue, due_today=due_today)

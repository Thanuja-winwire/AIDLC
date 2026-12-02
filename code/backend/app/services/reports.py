import csv
import io
from datetime import date, datetime, time, timedelta
from typing import List, Optional, Tuple

from fastapi import HTTPException
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models import Interaction, Lead, PipelineStage, Reminder, StageHistory, User, utcnow
from app.schemas import BreakdownRow, SummaryOut


def resolve_range(date_from: Optional[date], date_to: Optional[date]) -> Tuple[datetime, datetime]:
    """Return [start, end) as naive UTC datetimes. Default: the last 30 days up to today."""
    end_day = date_to or utcnow().date()
    start_day = date_from or (end_day - timedelta(days=30))
    if start_day > end_day:
        raise HTTPException(status_code=400, detail="date_from must be on or before date_to")
    return datetime.combine(start_day, time.min), datetime.combine(end_day + timedelta(days=1), time.min)


def owner_filter_for(user: User, executive_id: Optional[int]) -> Optional[int]:
    """Executives always get their own data; admins may narrow to one executive."""
    return user.id if user.role != "admin" else executive_id


def _closed_values(db: Session, status: str, owner_id: Optional[int], start: datetime, end: datetime) -> List[float]:
    flag = PipelineStage.is_won if status == "won" else PipelineStage.is_lost
    query = (
        db.query(Lead.id, Lead.estimated_value, func.max(StageHistory.changed_at))
        .join(StageHistory, StageHistory.lead_id == Lead.id)
        .join(PipelineStage, PipelineStage.id == StageHistory.to_stage_id)
        .filter(Lead.status == status, flag.is_(True))
    )
    if owner_id is not None:
        query = query.filter(Lead.owner_id == owner_id)
    rows = query.group_by(Lead.id, Lead.estimated_value).all()
    return [float(value or 0) for _id, value, closed_at in rows if closed_at is not None and start <= closed_at < end]


def compute_summary(db: Session, owner_id: Optional[int], start: datetime, end: datetime) -> SummaryOut:
    leads_q = db.query(Lead).filter(Lead.created_at >= start, Lead.created_at < end)
    if owner_id is not None:
        leads_q = leads_q.filter(Lead.owner_id == owner_id)
    won = _closed_values(db, "won", owner_id, start, end)
    lost = _closed_values(db, "lost", owner_id, start, end)

    open_q = db.query(func.coalesce(func.sum(Lead.estimated_value), 0)).filter(Lead.status == "open")
    if owner_id is not None:
        open_q = open_q.filter(Lead.owner_id == owner_id)

    inter_q = db.query(Interaction).filter(Interaction.occurred_at >= start, Interaction.occurred_at < end)
    if owner_id is not None:
        inter_q = inter_q.filter(Interaction.author_id == owner_id)

    overdue_q = db.query(Reminder).filter(Reminder.status == "pending", Reminder.due_at < utcnow())
    if owner_id is not None:
        overdue_q = overdue_q.filter(Reminder.owner_id == owner_id)

    closed = len(won) + len(lost)
    return SummaryOut(
        leads_created=leads_q.count(),
        leads_won=len(won),
        leads_lost=len(lost),
        conversion_rate=round(len(won) / closed * 100, 1) if closed else 0.0,
        pipeline_value=float(open_q.scalar() or 0),
        won_revenue=float(sum(won)),
        interactions_logged=inter_q.count(),
        overdue_reminders=overdue_q.count(),
    )


def summary(db: Session, user: User, date_from, date_to, executive_id) -> SummaryOut:
    start, end = resolve_range(date_from, date_to)
    return compute_summary(db, owner_filter_for(user, executive_id), start, end)


def breakdown(db: Session, date_from, date_to) -> List[BreakdownRow]:
    start, end = resolve_range(date_from, date_to)
    executives = db.query(User).filter(User.role == "sales_executive").order_by(User.name, User.id).all()
    return [
        BreakdownRow(executive_id=e.id, executive_name=e.name, **compute_summary(db, e.id, start, end).model_dump())
        for e in executives
    ]


CSV_COLUMNS = [
    "executive",
    "leads_created",
    "leads_won",
    "leads_lost",
    "conversion_rate",
    "pipeline_value",
    "won_revenue",
    "interactions_logged",
    "overdue_reminders",
]


def export_csv(db: Session, user: User, date_from, date_to) -> str:
    start, end = resolve_range(date_from, date_to)
    if user.role == "admin":
        rows = [(e.name, compute_summary(db, e.id, start, end)) for e in
                db.query(User).filter(User.role == "sales_executive").order_by(User.name, User.id).all()]
    else:
        rows = [(user.name, compute_summary(db, user.id, start, end))]
    buffer = io.StringIO()
    writer = csv.writer(buffer)
    writer.writerow(CSV_COLUMNS)
    for name, s in rows:
        writer.writerow(
            [name, s.leads_created, s.leads_won, s.leads_lost, s.conversion_rate, s.pipeline_value,
             s.won_revenue, s.interactions_logged, s.overdue_reminders]
        )
    return buffer.getvalue()

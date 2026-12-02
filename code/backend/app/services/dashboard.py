from sqlalchemy.orm import Session

from app.models import User
from app.schemas import DashboardOut, DashboardReminders, PipelineStat
from app.services import interactions as interaction_service
from app.services import pipeline as pipeline_service
from app.services import reminders as reminder_service
from app.services import reports as report_service


def build_dashboard(db: Session, user: User) -> DashboardOut:
    columns = pipeline_service.board(db, user)
    due = reminder_service.own_due(db, user, limit=10)
    start, end = report_service.resolve_range(None, None)
    return DashboardOut(
        pipeline=[PipelineStat(stage_name=c.stage.name, count=c.count, total_value=c.total_value) for c in columns],
        reminders=DashboardReminders(
            due_today=[reminder_service.to_out(r) for r in due["due_today"]],
            overdue=[reminder_service.to_out(r) for r in due["overdue"]],
        ),
        recent_interactions=[
            interaction_service.to_out(i) for i in interaction_service.list_interactions(db, user, None, None, limit=10)
        ],
        metrics=report_service.compute_summary(db, report_service.owner_filter_for(user, None), start, end),
    )

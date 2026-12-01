from apscheduler.schedulers.background import BackgroundScheduler

from app.core.config import get_settings
from app.expiry_job.service import run_expiry


def start_scheduler() -> BackgroundScheduler:
    scheduler = BackgroundScheduler(timezone="UTC")
    scheduler.add_job(
        run_expiry,
        "interval",
        minutes=get_settings().expiry_interval_minutes,
        id="expire-listings",
        max_instances=1,
        coalesce=True,
    )
    scheduler.start()
    return scheduler

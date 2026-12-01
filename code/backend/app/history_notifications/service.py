import uuid
from datetime import datetime

from sqlalchemy import func, select, update
from sqlalchemy.orm import Session

from app.core.errors import not_found
from app.core.models import (
    DonationHistory,
    DonationRequest,
    Listing,
    Notification,
    RequestStatus,
    Role,
    User,
    Category,
)
from app.history_notifications.schemas import HistoryOut


def notify(
    db: Session,
    user_id: uuid.UUID | None,
    type_: str,
    message: str,
    related_type: str | None = None,
    related_id: uuid.UUID | None = None,
) -> None:
    """Add a notification in the caller's transaction (no commit)."""
    if user_id is None:
        return
    db.add(
        Notification(user_id=user_id, type=type_, message=message, related_type=related_type, related_id=related_id)
    )


def record_history(
    db: Session,
    req: DonationRequest,
    listing: Listing,
    final_status: RequestStatus,
    volunteer_id: uuid.UUID | None = None,
) -> None:
    """Write the immutable history row exactly once per request (no commit)."""
    exists = db.scalar(select(DonationHistory.id).where(DonationHistory.request_id == req.id))
    if exists:
        return
    db.add(
        DonationHistory(
            request_id=req.id,
            donor_id=listing.donor_id,
            ngo_id=req.ngo_id,
            volunteer_id=volunteer_id,
            listing_title=listing.title,
            category=listing.category,
            quantity=req.quantity,
            unit=listing.unit,
            final_status=final_status,
        )
    )


def list_history(
    db: Session,
    user: User,
    final_status: RequestStatus | None = None,
    category: Category | None = None,
    date_from: datetime | None = None,
    date_to: datetime | None = None,
) -> list[HistoryOut]:
    q = select(DonationHistory)
    if user.role == Role.DONOR:
        q = q.where(DonationHistory.donor_id == user.id)
    elif user.role == Role.NGO:
        q = q.where(DonationHistory.ngo_id == user.id)
    elif user.role == Role.VOLUNTEER:
        q = q.where(DonationHistory.volunteer_id == user.id)
    if final_status:
        q = q.where(DonationHistory.final_status == final_status)
    if category:
        q = q.where(DonationHistory.category == category)
    if date_from:
        q = q.where(DonationHistory.occurred_at >= date_from)
    if date_to:
        q = q.where(DonationHistory.occurred_at <= date_to)
    rows = db.scalars(q.order_by(DonationHistory.occurred_at.desc()).limit(500)).all()

    names: dict[uuid.UUID, str] = {}

    def name_of(uid: uuid.UUID | None) -> str | None:
        if uid is None:
            return None
        if uid not in names:
            u = db.get(User, uid)
            names[uid] = u.display_name if u else "Unknown"
        return names[uid]

    out = []
    for r in rows:
        item = HistoryOut.model_validate(r)
        item.donor_name = name_of(r.donor_id)
        item.ngo_name = name_of(r.ngo_id)
        item.volunteer_name = name_of(r.volunteer_id)
        out.append(item)
    return out


def list_notifications(db: Session, user: User, limit: int = 50) -> tuple[int, list[Notification]]:
    unread = db.scalar(
        select(func.count()).select_from(Notification).where(Notification.user_id == user.id, Notification.is_read.is_(False))
    )
    items = db.scalars(
        select(Notification).where(Notification.user_id == user.id).order_by(Notification.created_at.desc()).limit(limit)
    ).all()
    return unread or 0, list(items)


def mark_read(db: Session, user: User, notification_id: uuid.UUID) -> None:
    n = db.get(Notification, notification_id)
    if n is None or n.user_id != user.id:
        raise not_found("Notification")
    n.is_read = True
    db.commit()


def mark_all_read(db: Session, user: User) -> None:
    db.execute(
        update(Notification).where(Notification.user_id == user.id, Notification.is_read.is_(False)).values(is_read=True)
    )
    db.commit()

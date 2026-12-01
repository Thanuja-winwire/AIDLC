import uuid

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.errors import forbidden, invalid_state, not_found
from app.core.models import (
    DeliveryStatus,
    DeliveryTask,
    DonationHistory,
    Listing,
    ListingStatus,
    RequestStatus,
    Role,
    User,
    UserStatus,
)
from app.history_notifications.service import notify


def list_users(db: Session, status: UserStatus | None = None, role: Role | None = None) -> list[User]:
    q = select(User)
    if status:
        q = q.where(User.status == status)
    if role:
        q = q.where(User.role == role)
    return list(db.scalars(q.order_by(User.created_at.desc())))


def _get(db: Session, user_id: uuid.UUID) -> User:
    user = db.get(User, user_id)
    if user is None:
        raise not_found("User")
    return user


def approve(db: Session, user_id: uuid.UUID) -> User:
    user = _get(db, user_id)
    if user.status not in (UserStatus.PENDING, UserStatus.REJECTED, UserStatus.DEACTIVATED):
        raise invalid_state("User is already active")
    user.status = UserStatus.ACTIVE
    notify(db, user.id, "ACCOUNT_APPROVED", "Your account was approved. You can now use the platform.", "user", user.id)
    db.commit()
    return user


def reject(db: Session, user_id: uuid.UUID) -> User:
    user = _get(db, user_id)
    if user.status != UserStatus.PENDING:
        raise invalid_state("Only pending accounts can be rejected")
    user.status = UserStatus.REJECTED
    db.commit()
    return user


def deactivate(db: Session, admin: User, user_id: uuid.UUID) -> User:
    if admin.id == user_id:
        raise forbidden("You cannot deactivate your own account")
    user = _get(db, user_id)
    user.status = UserStatus.DEACTIVATED
    db.commit()
    return user


def dashboard(db: Session) -> dict:
    completed = db.scalar(
        select(func.count()).select_from(DonationHistory).where(DonationHistory.final_status == RequestStatus.COMPLETED)
    )
    qty = db.scalar(
        select(func.coalesce(func.sum(DonationHistory.quantity), 0)).where(
            DonationHistory.final_status == RequestStatus.COMPLETED
        )
    )
    active = db.scalar(
        select(func.count())
        .select_from(Listing)
        .where(Listing.status.in_([ListingStatus.AVAILABLE, ListingStatus.FULLY_RESERVED]))
    )
    open_deliveries = db.scalar(
        select(func.count())
        .select_from(DeliveryTask)
        .where(DeliveryTask.status.in_([DeliveryStatus.OPEN, DeliveryStatus.CLAIMED, DeliveryStatus.PICKED_UP]))
    )
    pending_users = db.scalar(select(func.count()).select_from(User).where(User.status == UserStatus.PENDING))
    return {
        "completed_donations": completed or 0,
        "completed_quantity": float(qty or 0),
        "active_listings": active or 0,
        "open_deliveries": open_deliveries or 0,
        "pending_users": pending_users or 0,
    }

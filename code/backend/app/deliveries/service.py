import uuid

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.db import utcnow
from app.core.errors import AppError, forbidden, invalid_state, not_found
from app.core.models import DeliveryStatus, DeliveryTask, DonationRequest, RequestStatus, User
from app.deliveries.schemas import TaskOut
from app.history_notifications.service import notify


def to_out(task: DeliveryTask) -> TaskOut:
    req = task.request
    listing = req.listing
    return TaskOut(
        id=task.id,
        request_id=req.id,
        status=task.status,
        volunteer_id=task.volunteer_id,
        claimed_at=task.claimed_at,
        picked_up_at=task.picked_up_at,
        delivered_at=task.delivered_at,
        listing_title=listing.title,
        category=listing.category,
        quantity=req.quantity,
        unit=listing.unit,
        allergen_notes=listing.allergen_notes,
        pickup_address=listing.pickup_address,
        dropoff_address=req.dropoff_address,
        pickup_time=req.pickup_time,
        expiry_at=listing.expiry_at,
        donor_name=listing.donor.display_name,
        ngo_name=req.ngo.display_name,
    )


def board(db: Session) -> list[DeliveryTask]:
    q = (
        select(DeliveryTask)
        .join(DonationRequest, DonationRequest.id == DeliveryTask.request_id)
        .where(DeliveryTask.status == DeliveryStatus.OPEN, DonationRequest.status == RequestStatus.APPROVED)
        .order_by(DonationRequest.pickup_time.asc())
    )
    return list(db.scalars(q))


def mine(db: Session, volunteer: User) -> list[DeliveryTask]:
    q = select(DeliveryTask).where(DeliveryTask.volunteer_id == volunteer.id).order_by(DeliveryTask.updated_at.desc())
    return list(db.scalars(q))


def _locked_task(db: Session, task_id: uuid.UUID) -> DeliveryTask:
    task = db.scalar(select(DeliveryTask).where(DeliveryTask.id == task_id).with_for_update())
    if task is None:
        raise not_found("Delivery task")
    db.refresh(task)
    return task


def _party_ids(task: DeliveryTask) -> list[uuid.UUID]:
    return [task.request.listing.donor_id, task.request.ngo_id]


def claim(db: Session, volunteer: User, task_id: uuid.UUID) -> DeliveryTask:
    task = _locked_task(db, task_id)
    if task.status != DeliveryStatus.OPEN or task.request.status != RequestStatus.APPROVED:
        raise AppError(409, "ALREADY_CLAIMED", "This delivery was already claimed by another volunteer")
    task.status = DeliveryStatus.CLAIMED
    task.volunteer_id = volunteer.id
    task.claimed_at = utcnow()
    title = task.request.listing.title
    for uid in _party_ids(task):
        notify(db, uid, "DELIVERY_CLAIMED", f"{volunteer.display_name} will deliver \"{title}\"", "request", task.request_id)
    db.commit()
    return task


def _owned(task: DeliveryTask, volunteer: User) -> None:
    if task.volunteer_id != volunteer.id:
        raise forbidden("This delivery is assigned to another volunteer")


def release(db: Session, volunteer: User, task_id: uuid.UUID) -> DeliveryTask:
    task = _locked_task(db, task_id)
    _owned(task, volunteer)
    if task.status != DeliveryStatus.CLAIMED:
        raise invalid_state("Only a claimed delivery can be released before pickup")
    task.status = DeliveryStatus.OPEN
    task.volunteer_id = None
    task.claimed_at = None
    title = task.request.listing.title
    for uid in _party_ids(task):
        notify(db, uid, "DELIVERY_RELEASED", f"{volunteer.display_name} released the delivery of \"{title}\"", "request", task.request_id)
    db.commit()
    return task


def picked_up(db: Session, volunteer: User, task_id: uuid.UUID) -> DeliveryTask:
    task = _locked_task(db, task_id)
    _owned(task, volunteer)
    if task.status != DeliveryStatus.CLAIMED:
        raise invalid_state("Delivery must be claimed before it can be marked picked up")
    task.status = DeliveryStatus.PICKED_UP
    task.picked_up_at = utcnow()
    title = task.request.listing.title
    for uid in _party_ids(task):
        notify(db, uid, "DELIVERY_PICKED_UP", f"\"{title}\" was picked up", "request", task.request_id)
    db.commit()
    return task


def delivered(db: Session, volunteer: User, task_id: uuid.UUID) -> DeliveryTask:
    task = _locked_task(db, task_id)
    _owned(task, volunteer)
    if task.status != DeliveryStatus.PICKED_UP:
        raise invalid_state("Delivery must be picked up before it can be marked delivered")
    task.status = DeliveryStatus.DELIVERED
    task.delivered_at = utcnow()
    notify(
        db,
        task.request.ngo_id,
        "DELIVERY_DELIVERED",
        f"\"{task.request.listing.title}\" was delivered. Please confirm receipt.",
        "request",
        task.request_id,
    )
    db.commit()
    return task

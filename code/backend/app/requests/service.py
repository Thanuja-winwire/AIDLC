import uuid
from datetime import datetime
from decimal import Decimal

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.db import utcnow
from app.core.errors import AppError, forbidden, invalid_state, not_found, quantity_exceeded, validation_error
from app.core.models import (
    DeliveryStatus,
    DeliveryTask,
    DonationRequest,
    Fulfilment,
    Listing,
    ListingStatus,
    RequestStatus,
    Role,
    User,
)
from app.history_notifications.service import notify, record_history
from app.requests.schemas import RequestCreate, RequestOut

ACTIVE = (RequestStatus.PENDING, RequestStatus.APPROVED)


# ---------- helpers ----------

def get_task(db: Session, request_id: uuid.UUID, lock: bool = False) -> DeliveryTask | None:
    q = select(DeliveryTask).where(DeliveryTask.request_id == request_id)
    if lock:
        q = q.with_for_update()
    return db.scalar(q)


def to_out(db: Session, req: DonationRequest) -> RequestOut:
    out = RequestOut.model_validate(req)
    listing = req.listing
    out.listing_title = listing.title
    out.listing_unit = listing.unit
    out.listing_category = listing.category
    out.pickup_address = listing.pickup_address
    out.ngo_name = req.ngo.display_name
    out.donor_name = listing.donor.display_name
    task = get_task(db, req.id)
    if task:
        out.delivery_status = task.status
        out.volunteer_name = task.volunteer.display_name if task.volunteer else None
    return out


def lock_listing_and_request(db: Session, request_id: uuid.UUID) -> tuple[Listing, DonationRequest]:
    """Lock order: Listing, then DonationRequest (BR-34)."""
    peek = db.get(DonationRequest, request_id)
    if peek is None:
        raise not_found("Request")
    listing = db.scalar(select(Listing).where(Listing.id == peek.listing_id).with_for_update())
    req = db.scalar(select(DonationRequest).where(DonationRequest.id == request_id).with_for_update())
    db.refresh(listing)
    db.refresh(req)
    return listing, req


def release_quantity(listing: Listing, req: DonationRequest) -> None:
    """Return reserved quantity of an APPROVED request to the listing (BR-18)."""
    listing.quantity_reserved = max(Decimal("0"), Decimal(listing.quantity_reserved) - Decimal(req.quantity))
    if listing.status == ListingStatus.FULLY_RESERVED and listing.quantity_remaining > 0:
        if listing.expiry_at > utcnow():
            listing.status = ListingStatus.AVAILABLE


def close_request(
    db: Session,
    req: DonationRequest,
    listing: Listing,
    final_status: RequestStatus,
    reason: str,
    actor_id: uuid.UUID | None = None,
) -> None:
    """Move an active request to CANCELLED/CLOSED: release quantity, cancel task, history, notify.

    Caller holds the listing and request locks and commits. Listing status for expiry is set by the caller.
    """
    was_approved = req.status == RequestStatus.APPROVED
    if was_approved:
        release_quantity(listing, req)
    task = get_task(db, req.id, lock=True)
    volunteer_id = None
    if task and task.status != DeliveryStatus.CANCELLED:
        volunteer_id = task.volunteer_id
        task.status = DeliveryStatus.CANCELLED
    req.status = final_status
    record_history(db, req, listing, final_status, volunteer_id)
    msg = f"Request for \"{listing.title}\" was {final_status.value.lower()}: {reason}"
    recipients = {listing.donor_id, req.ngo_id}
    if volunteer_id:
        recipients.add(volunteer_id)
    if actor_id:
        recipients.discard(actor_id)
    for uid in recipients:
        notify(db, uid, f"REQUEST_{final_status.value}", msg, "request", req.id)


# ---------- NGO actions ----------

def create(db: Session, ngo: User, data: RequestCreate) -> DonationRequest:
    listing = db.scalar(select(Listing).where(Listing.id == data.listing_id).with_for_update())
    if listing is None:
        raise not_found("Listing")
    if listing.status not in (ListingStatus.AVAILABLE, ListingStatus.FULLY_RESERVED) or listing.expiry_at <= utcnow():
        raise AppError(409, "LISTING_EXPIRED", "This listing is no longer available")
    existing = db.scalar(
        select(DonationRequest.id).where(
            DonationRequest.listing_id == listing.id,
            DonationRequest.ngo_id == ngo.id,
            DonationRequest.status.in_(ACTIVE),
        )
    )
    if existing:
        raise AppError(409, "DUPLICATE_REQUEST", "You already have an active request for this listing")
    remaining = listing.quantity_remaining
    if Decimal(data.quantity) > remaining:
        raise quantity_exceeded(remaining)
    req = DonationRequest(
        listing_id=listing.id,
        ngo_id=ngo.id,
        quantity=data.quantity,
        fulfilment=data.fulfilment,
        dropoff_address=data.dropoff_address or ngo.address,
        status=RequestStatus.PENDING,
    )
    db.add(req)
    db.flush()
    notify(
        db,
        listing.donor_id,
        "REQUEST_NEW",
        f"{ngo.display_name} requested {float(data.quantity)} {listing.unit} of \"{listing.title}\"",
        "request",
        req.id,
    )
    db.commit()
    return req


def list_for_ngo(db: Session, ngo: User) -> list[DonationRequest]:
    return list(
        db.scalars(select(DonationRequest).where(DonationRequest.ngo_id == ngo.id).order_by(DonationRequest.created_at.desc()))
    )


def list_for_listing(db: Session, donor: User, listing_id: uuid.UUID) -> list[DonationRequest]:
    listing = db.get(Listing, listing_id)
    if listing is None:
        raise not_found("Listing")
    if listing.donor_id != donor.id:
        raise forbidden("This listing belongs to another donor")
    return list(
        db.scalars(
            select(DonationRequest).where(DonationRequest.listing_id == listing_id).order_by(DonationRequest.created_at.desc())
        )
    )


# ---------- donor actions ----------

def approve(db: Session, donor: User, request_id: uuid.UUID, pickup_time: datetime) -> DonationRequest:
    listing, req = lock_listing_and_request(db, request_id)
    if listing.donor_id != donor.id:
        raise forbidden("This listing belongs to another donor")
    if req.status != RequestStatus.PENDING:
        raise invalid_state("Only pending requests can be approved")
    if listing.status not in (ListingStatus.AVAILABLE, ListingStatus.FULLY_RESERVED) or listing.expiry_at <= utcnow():
        raise AppError(409, "LISTING_EXPIRED", "This listing is no longer available")
    if not (listing.pickup_window_start <= pickup_time <= listing.pickup_window_end) or pickup_time >= listing.expiry_at:
        raise validation_error(
            "Pickup time must be inside the listing's pickup window",
            {"fields": {"pickup_time": "Outside the pickup window"}},
        )
    remaining = listing.quantity_remaining
    if Decimal(req.quantity) > remaining:
        raise quantity_exceeded(remaining)
    listing.quantity_reserved = Decimal(listing.quantity_reserved) + Decimal(req.quantity)
    if listing.quantity_remaining <= 0:
        listing.status = ListingStatus.FULLY_RESERVED
    req.status = RequestStatus.APPROVED
    req.pickup_time = pickup_time
    if req.fulfilment == Fulfilment.VOLUNTEER_DELIVERY:
        db.add(DeliveryTask(request_id=req.id, status=DeliveryStatus.OPEN))
    notify(
        db,
        req.ngo_id,
        "REQUEST_APPROVED",
        f"Your request for \"{listing.title}\" was approved. Pickup at {pickup_time:%Y-%m-%d %H:%M} UTC.",
        "request",
        req.id,
    )
    db.commit()
    return req


def decline(db: Session, donor: User, request_id: uuid.UUID, reason: str | None) -> DonationRequest:
    listing, req = lock_listing_and_request(db, request_id)
    if listing.donor_id != donor.id:
        raise forbidden("This listing belongs to another donor")
    if req.status != RequestStatus.PENDING:
        raise invalid_state("Only pending requests can be declined")
    req.status = RequestStatus.DECLINED
    req.decline_reason = reason
    record_history(db, req, listing, RequestStatus.DECLINED)
    notify(
        db,
        req.ngo_id,
        "REQUEST_DECLINED",
        f"Your request for \"{listing.title}\" was declined" + (f": {reason}" if reason else ""),
        "request",
        req.id,
    )
    db.commit()
    return req


# ---------- cancel / complete ----------

def cancel(db: Session, user: User, request_id: uuid.UUID) -> DonationRequest:
    listing, req = lock_listing_and_request(db, request_id)
    is_ngo = user.role == Role.NGO and req.ngo_id == user.id
    is_donor = user.role == Role.DONOR and listing.donor_id == user.id
    if not (is_ngo or is_donor):
        raise forbidden("You cannot cancel this request")
    if req.status not in ACTIVE:
        raise invalid_state("This request can no longer be cancelled")
    if is_donor and req.status == RequestStatus.PENDING:
        raise invalid_state("Decline pending requests instead of cancelling them")
    task = get_task(db, req.id)
    if task and task.status in (DeliveryStatus.PICKED_UP, DeliveryStatus.DELIVERED):
        raise invalid_state("The food is already on its way and the request cannot be cancelled")
    close_request(db, req, listing, RequestStatus.CANCELLED, f"cancelled by {user.display_name}", actor_id=user.id)
    db.commit()
    return req


def confirm(db: Session, user: User, request_id: uuid.UUID) -> DonationRequest:
    listing, req = lock_listing_and_request(db, request_id)
    if req.status != RequestStatus.APPROVED:
        raise invalid_state("Only approved requests can be completed")
    task = get_task(db, req.id, lock=True)
    volunteer_id = None
    if req.fulfilment == Fulfilment.VOLUNTEER_DELIVERY:
        if user.role != Role.NGO or req.ngo_id != user.id:
            raise forbidden("Only the requesting NGO can confirm receipt")
        if task is None or task.status != DeliveryStatus.DELIVERED:
            raise invalid_state("Receipt can be confirmed once the delivery is marked Delivered")
        volunteer_id = task.volunteer_id
        others = [listing.donor_id, volunteer_id]
    else:
        if user.role != Role.DONOR or listing.donor_id != user.id:
            raise forbidden("Only the donor can confirm handover for self-pickup")
        if req.pickup_time and req.pickup_time > utcnow():
            raise invalid_state("Handover can be confirmed once the pickup time has been reached")
        others = [req.ngo_id]
    req.status = RequestStatus.COMPLETED
    req.completed_at = utcnow()
    record_history(db, req, listing, RequestStatus.COMPLETED, volunteer_id)
    for uid in others:
        notify(db, uid, "REQUEST_COMPLETED", f"Donation of \"{listing.title}\" is complete", "request", req.id)
    db.commit()
    return req

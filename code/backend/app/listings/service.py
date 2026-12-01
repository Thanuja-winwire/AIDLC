import uuid
from datetime import timedelta
from decimal import Decimal

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.db import utcnow
from app.core.errors import AppError, forbidden, invalid_state, not_found, validation_error
from app.core.models import (
    Category,
    DonationRequest,
    Listing,
    ListingStatus,
    RequestStatus,
    User,
)
from app.listings.schemas import ListingCreate, ListingOut, ListingUpdate
from app.requests import service as requests_service


def to_out(listing: Listing) -> ListingOut:
    out = ListingOut.model_validate(listing)
    hours = get_settings().expiring_soon_hours
    out.expiring_soon = listing.status == ListingStatus.AVAILABLE and listing.expiry_at - utcnow() <= timedelta(hours=hours)
    out.donor_name = listing.donor.display_name if listing.donor else None
    return out


def _validate_times(expiry_at, start, end, check_future: bool = True) -> None:
    if check_future and expiry_at <= utcnow():
        raise validation_error("Expiry must be in the future", {"fields": {"expiry_at": "Must be in the future"}})
    if end <= start:
        raise validation_error("Pickup window end must be after start", {"fields": {"pickup_window_end": "Must be after start"}})
    if end > expiry_at:
        raise validation_error(
            "Pickup window must end before the food expires", {"fields": {"pickup_window_end": "Must not be after expiry"}}
        )


def create(db: Session, donor: User, data: ListingCreate) -> Listing:
    _validate_times(data.expiry_at, data.pickup_window_start, data.pickup_window_end)
    listing = Listing(donor_id=donor.id, quantity_reserved=Decimal("0"), status=ListingStatus.AVAILABLE, **data.model_dump())
    db.add(listing)
    db.commit()
    return listing


def _get_owned(db: Session, donor: User, listing_id: uuid.UUID, lock: bool = False) -> Listing:
    q = select(Listing).where(Listing.id == listing_id)
    if lock:
        q = q.with_for_update()
    listing = db.scalar(q)
    if listing is None:
        raise not_found("Listing")
    if listing.donor_id != donor.id:
        raise forbidden("This listing belongs to another donor")
    return listing


def get_for_user(db: Session, user: User, listing_id: uuid.UUID) -> Listing:
    listing = db.get(Listing, listing_id)
    if listing is None:
        raise not_found("Listing")
    if user.role.value == "DONOR" and listing.donor_id != user.id:
        raise forbidden("This listing belongs to another donor")
    if user.role.value in ("NGO", "VOLUNTEER") and listing.status in (ListingStatus.EXPIRED, ListingStatus.WITHDRAWN):
        raise not_found("Listing")
    return listing


def update(db: Session, donor: User, listing_id: uuid.UUID, data: ListingUpdate) -> Listing:
    listing = _get_owned(db, donor, listing_id, lock=True)
    if listing.status in (ListingStatus.EXPIRED, ListingStatus.WITHDRAWN):
        raise invalid_state("This listing can no longer be edited")
    approved = db.scalar(
        select(DonationRequest.id).where(
            DonationRequest.listing_id == listing.id, DonationRequest.status == RequestStatus.APPROVED
        )
    )
    if approved:
        raise invalid_state("Listings with approved requests cannot be edited")
    changes = data.model_dump(exclude_unset=True, exclude_none=True)
    merged_expiry = changes.get("expiry_at", listing.expiry_at)
    merged_start = changes.get("pickup_window_start", listing.pickup_window_start)
    merged_end = changes.get("pickup_window_end", listing.pickup_window_end)
    _validate_times(merged_expiry, merged_start, merged_end, check_future="expiry_at" in changes)
    new_total = changes.get("quantity_total")
    if new_total is not None and Decimal(new_total) < Decimal(listing.quantity_reserved):
        raise validation_error(
            "Total quantity cannot be below the reserved quantity",
            {"fields": {"quantity_total": f"Must be at least {float(listing.quantity_reserved)}"}},
        )
    for key, value in changes.items():
        setattr(listing, key, value)
    db.commit()
    return listing


def withdraw(db: Session, donor: User, listing_id: uuid.UUID) -> Listing:
    listing = _get_owned(db, donor, listing_id, lock=True)
    if listing.status in (ListingStatus.EXPIRED, ListingStatus.WITHDRAWN):
        raise invalid_state("This listing is already closed")
    reqs = db.scalars(
        select(DonationRequest).where(
            DonationRequest.listing_id == listing.id,
            DonationRequest.status.in_([RequestStatus.PENDING, RequestStatus.APPROVED]),
        ).with_for_update()
    ).all()
    if any(r.status == RequestStatus.APPROVED for r in reqs):
        raise invalid_state("Cannot withdraw a listing with approved requests; cancel them first")
    listing.status = ListingStatus.WITHDRAWN
    for r in reqs:
        requests_service.close_request(db, r, listing, RequestStatus.CLOSED, "The donor withdrew the listing")
    db.commit()
    return listing


def list_mine(db: Session, donor: User) -> list[Listing]:
    return list(db.scalars(select(Listing).where(Listing.donor_id == donor.id).order_by(Listing.created_at.desc())))


def browse(
    db: Session,
    category: Category | None = None,
    expiry_before=None,
    expiry_after=None,
) -> list[Listing]:
    q = select(Listing).where(
        Listing.status == ListingStatus.AVAILABLE,
        Listing.expiry_at > utcnow(),
    )
    if category:
        q = q.where(Listing.category == category)
    if expiry_before:
        q = q.where(Listing.expiry_at <= expiry_before)
    if expiry_after:
        q = q.where(Listing.expiry_at >= expiry_after)
    rows = db.scalars(q.order_by(Listing.expiry_at.asc())).all()
    return [r for r in rows if r.quantity_remaining > 0]

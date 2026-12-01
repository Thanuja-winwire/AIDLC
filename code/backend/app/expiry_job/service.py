import logging

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.db import SessionLocal, utcnow
from app.core.models import DonationRequest, Listing, ListingStatus, RequestStatus
from app.requests.service import ACTIVE, close_request

log = logging.getLogger(__name__)


def expire_listing(db: Session, listing_id) -> bool:
    """Expire one listing in its own transaction. Idempotent. Lock order: listing, requests, tasks."""
    listing = db.scalar(select(Listing).where(Listing.id == listing_id).with_for_update())
    if listing is None:
        return False
    db.refresh(listing)
    if listing.status not in (ListingStatus.AVAILABLE, ListingStatus.FULLY_RESERVED) or listing.expiry_at > utcnow():
        db.rollback()
        return False
    listing.status = ListingStatus.EXPIRED
    reqs = db.scalars(
        select(DonationRequest)
        .where(DonationRequest.listing_id == listing.id, DonationRequest.status.in_(ACTIVE))
        .with_for_update()
    ).all()
    for req in reqs:
        close_request(db, req, listing, RequestStatus.CLOSED, "the listing expired")
    db.commit()
    return True


def run_expiry(db: Session | None = None) -> int:
    """Expire all due listings. Returns how many were expired."""
    own = db is None
    session = db or SessionLocal()
    count = 0
    try:
        ids = session.scalars(
            select(Listing.id).where(
                Listing.status.in_([ListingStatus.AVAILABLE, ListingStatus.FULLY_RESERVED]),
                Listing.expiry_at <= utcnow(),
            )
        ).all()
        for listing_id in ids:
            try:
                if expire_listing(session, listing_id):
                    count += 1
            except Exception:  # one bad listing must not stop the run
                session.rollback()
                log.exception("Failed to expire listing %s", listing_id)
    finally:
        if own:
            session.close()
    return count

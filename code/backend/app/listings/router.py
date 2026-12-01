import uuid
from datetime import datetime

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.core.deps import get_current_user, require_roles
from app.core.models import Category, Role, User
from app.listings import service
from app.listings.schemas import ListingCreate, ListingOut, ListingUpdate

router = APIRouter(prefix="/listings", tags=["listings"])


@router.post("", response_model=ListingOut, status_code=201)
def create_listing(data: ListingCreate, donor: User = Depends(require_roles(Role.DONOR)), db: Session = Depends(get_db)):
    return service.to_out(service.create(db, donor, data))


@router.get("/mine", response_model=list[ListingOut])
def my_listings(donor: User = Depends(require_roles(Role.DONOR)), db: Session = Depends(get_db)):
    return [service.to_out(item) for item in service.list_mine(db, donor)]


@router.get("", response_model=list[ListingOut])
def browse(
    category: Category | None = None,
    expiry_before: datetime | None = None,
    expiry_after: datetime | None = None,
    _: User = Depends(require_roles(Role.NGO, Role.VOLUNTEER, Role.ADMIN)),
    db: Session = Depends(get_db),
):
    return [service.to_out(item) for item in service.browse(db, category, expiry_before, expiry_after)]


@router.get("/{listing_id}", response_model=ListingOut)
def get_listing(listing_id: uuid.UUID, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return service.to_out(service.get_for_user(db, user, listing_id))


@router.patch("/{listing_id}", response_model=ListingOut)
def update_listing(
    listing_id: uuid.UUID,
    data: ListingUpdate,
    donor: User = Depends(require_roles(Role.DONOR)),
    db: Session = Depends(get_db),
):
    return service.to_out(service.update(db, donor, listing_id, data))


@router.post("/{listing_id}/withdraw", response_model=ListingOut)
def withdraw_listing(listing_id: uuid.UUID, donor: User = Depends(require_roles(Role.DONOR)), db: Session = Depends(get_db)):
    return service.to_out(service.withdraw(db, donor, listing_id))

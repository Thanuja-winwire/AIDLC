import uuid

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.core.deps import require_roles
from app.core.models import Role, User
from app.requests import service
from app.requests.schemas import ApproveIn, DeclineIn, RequestCreate, RequestOut

router = APIRouter(prefix="/requests", tags=["requests"])


@router.post("", response_model=RequestOut, status_code=201)
def submit(data: RequestCreate, ngo: User = Depends(require_roles(Role.NGO)), db: Session = Depends(get_db)):
    return service.to_out(db, service.create(db, ngo, data))


@router.get("/mine", response_model=list[RequestOut])
def mine(ngo: User = Depends(require_roles(Role.NGO)), db: Session = Depends(get_db)):
    return [service.to_out(db, r) for r in service.list_for_ngo(db, ngo)]


@router.get("/listing/{listing_id}", response_model=list[RequestOut])
def for_listing(listing_id: uuid.UUID, donor: User = Depends(require_roles(Role.DONOR)), db: Session = Depends(get_db)):
    return [service.to_out(db, r) for r in service.list_for_listing(db, donor, listing_id)]


@router.post("/{request_id}/approve", response_model=RequestOut)
def approve(
    request_id: uuid.UUID, data: ApproveIn, donor: User = Depends(require_roles(Role.DONOR)), db: Session = Depends(get_db)
):
    return service.to_out(db, service.approve(db, donor, request_id, data.pickup_time))


@router.post("/{request_id}/decline", response_model=RequestOut)
def decline(
    request_id: uuid.UUID,
    data: DeclineIn,
    donor: User = Depends(require_roles(Role.DONOR)),
    db: Session = Depends(get_db),
):
    return service.to_out(db, service.decline(db, donor, request_id, data.reason))


@router.post("/{request_id}/cancel", response_model=RequestOut)
def cancel(request_id: uuid.UUID, user: User = Depends(require_roles(Role.NGO, Role.DONOR)), db: Session = Depends(get_db)):
    return service.to_out(db, service.cancel(db, user, request_id))


@router.post("/{request_id}/confirm", response_model=RequestOut)
def confirm(request_id: uuid.UUID, user: User = Depends(require_roles(Role.NGO, Role.DONOR)), db: Session = Depends(get_db)):
    return service.to_out(db, service.confirm(db, user, request_id))

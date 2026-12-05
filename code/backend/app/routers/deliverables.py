from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.entities import User
from app.routers.deps import get_current_user, require_role
from app.schemas.api import DeliverableCreate, DeliverableOut, DeliverableReject
from app.services import deliverable_service as svc

router = APIRouter(prefix="/api", tags=["deliverables"])


@router.get("/milestones/{milestone_id}/deliverables", response_model=list[DeliverableOut])
def list_deliverables(milestone_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return svc.list_deliverables(db, user, milestone_id)


@router.post("/milestones/{milestone_id}/deliverables", response_model=DeliverableOut, status_code=201)
def submit(milestone_id: int, data: DeliverableCreate, user: User = Depends(require_role("freelancer")), db: Session = Depends(get_db)):
    return svc.submit_deliverable(db, user, milestone_id, data)


@router.post("/deliverables/{deliverable_id}/accept", response_model=DeliverableOut)
def accept(deliverable_id: int, user: User = Depends(require_role("client")), db: Session = Depends(get_db)):
    return svc.accept_deliverable(db, user, deliverable_id)


@router.post("/deliverables/{deliverable_id}/reject", response_model=DeliverableOut)
def reject(deliverable_id: int, data: DeliverableReject, user: User = Depends(require_role("client")), db: Session = Depends(get_db)):
    return svc.reject_deliverable(db, user, deliverable_id, data.feedback)

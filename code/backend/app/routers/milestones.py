from fastapi import APIRouter, Depends, Response
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.entities import User
from app.routers.deps import get_current_user, require_role
from app.schemas.api import MilestoneCreate, MilestoneOut, MilestoneUpdate
from app.services import milestone_service as svc

router = APIRouter(prefix="/api", tags=["milestones"])


@router.get("/contracts/{contract_id}/milestones", response_model=list[MilestoneOut])
def list_milestones(contract_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return [svc.milestone_out(db, m) for m in svc.list_milestones(db, user, contract_id)]


@router.post("/contracts/{contract_id}/milestones", response_model=MilestoneOut, status_code=201)
def create(contract_id: int, data: MilestoneCreate, user: User = Depends(require_role("client")), db: Session = Depends(get_db)):
    return svc.milestone_out(db, svc.create_milestone(db, user, contract_id, data))


@router.put("/milestones/{milestone_id}", response_model=MilestoneOut)
def update(milestone_id: int, data: MilestoneUpdate, user: User = Depends(require_role("client")), db: Session = Depends(get_db)):
    return svc.milestone_out(db, svc.update_milestone(db, user, milestone_id, data))


@router.delete("/milestones/{milestone_id}", status_code=204)
def delete(milestone_id: int, user: User = Depends(require_role("client")), db: Session = Depends(get_db)):
    svc.delete_milestone(db, user, milestone_id)
    return Response(status_code=204)

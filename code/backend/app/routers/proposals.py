from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.entities import User
from app.routers.deps import get_current_user, require_role
from app.schemas.api import ContractOut, ProposalCreate, ProposalOut
from app.services import contract_service, proposal_service as svc

router = APIRouter(prefix="/api", tags=["proposals"])


@router.post("/projects/{project_id}/proposals", response_model=ProposalOut, status_code=201)
def submit(project_id: int, data: ProposalCreate, user: User = Depends(require_role("freelancer")), db: Session = Depends(get_db)):
    return svc.proposal_out(db, svc.submit_proposal(db, user, project_id, data))


@router.get("/projects/{project_id}/proposals", response_model=list[ProposalOut])
def list_for_project(project_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return [svc.proposal_out(db, p) for p in svc.list_for_project(db, user, project_id)]


@router.get("/proposals/mine", response_model=list[ProposalOut])
def mine(user: User = Depends(require_role("freelancer")), db: Session = Depends(get_db)):
    return [svc.proposal_out(db, p) for p in svc.list_mine(db, user)]


@router.post("/proposals/{proposal_id}/withdraw", response_model=ProposalOut)
def withdraw(proposal_id: int, user: User = Depends(require_role("freelancer")), db: Session = Depends(get_db)):
    return svc.proposal_out(db, svc.withdraw_proposal(db, user, proposal_id))


@router.post("/proposals/{proposal_id}/accept", response_model=ContractOut)
def accept(proposal_id: int, user: User = Depends(require_role("client")), db: Session = Depends(get_db)):
    return contract_service.contract_out(db, svc.accept_proposal(db, user, proposal_id))


@router.post("/proposals/{proposal_id}/reject", response_model=ProposalOut)
def reject(proposal_id: int, user: User = Depends(require_role("client")), db: Session = Depends(get_db)):
    return svc.proposal_out(db, svc.reject_proposal(db, user, proposal_id))

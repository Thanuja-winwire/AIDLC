from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.entities import User
from app.routers.deps import get_current_user, require_role
from app.schemas.api import ContractOut
from app.services import contract_service as svc

router = APIRouter(prefix="/api/contracts", tags=["contracts"])


@router.get("", response_model=list[ContractOut])
def list_contracts(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return [svc.contract_out(db, c) for c in svc.list_contracts(db, user)]


@router.get("/{contract_id}", response_model=ContractOut)
def get(contract_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return svc.contract_out(db, svc.get_contract(db, user, contract_id))


@router.post("/{contract_id}/complete", response_model=ContractOut)
def complete(contract_id: int, user: User = Depends(require_role("client")), db: Session = Depends(get_db)):
    return svc.contract_out(db, svc.complete_contract(db, user, contract_id))


@router.post("/{contract_id}/cancel", response_model=ContractOut)
def cancel(contract_id: int, user: User = Depends(require_role("client")), db: Session = Depends(get_db)):
    return svc.contract_out(db, svc.cancel_contract(db, user, contract_id))

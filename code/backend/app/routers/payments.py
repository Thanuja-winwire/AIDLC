from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.entities import User
from app.routers.deps import get_current_user
from app.schemas.api import PaymentCreate, PaymentOut, PaymentSummary
from app.services import payment_service as svc

router = APIRouter(prefix="/api", tags=["payments"])


@router.get("/contracts/{contract_id}/payments", response_model=PaymentSummary)
def list_payments(contract_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return svc.contract_payment_summary(db, user, contract_id)


@router.post("/milestones/{milestone_id}/payments", response_model=PaymentOut, status_code=201)
def record(milestone_id: int, data: PaymentCreate, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return svc.payment_out(db, svc.record_payment(db, user, milestone_id, data))

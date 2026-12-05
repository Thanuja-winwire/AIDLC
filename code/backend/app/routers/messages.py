from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.entities import User
from app.routers.deps import get_current_user
from app.schemas.api import MessageCreate, MessageOut
from app.services import message_service as svc

router = APIRouter(prefix="/api/contracts", tags=["messages"])


@router.get("/{contract_id}/messages", response_model=list[MessageOut])
def list_messages(contract_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return [svc.message_out(db, m) for m in svc.list_messages(db, user, contract_id)]


@router.post("/{contract_id}/messages", response_model=MessageOut, status_code=201)
def post_message(contract_id: int, data: MessageCreate, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return svc.message_out(db, svc.post_message(db, user, contract_id, data.body))

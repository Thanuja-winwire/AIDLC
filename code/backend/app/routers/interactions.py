from typing import List, Optional

from fastapi import APIRouter, Depends, Response
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User
from app.schemas import InteractionCreate, InteractionOut
from app.security import get_current_user
from app.services import interactions as service

router = APIRouter(prefix="/api/interactions", tags=["interactions"])


@router.get("", response_model=List[InteractionOut])
def list_interactions(
    customer_id: Optional[int] = None,
    lead_id: Optional[int] = None,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return [service.to_out(i) for i in service.list_interactions(db, user, customer_id, lead_id)]


@router.post("", response_model=InteractionOut, status_code=201)
def create_interaction(body: InteractionCreate, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return service.to_out(service.create_interaction(db, user, body))


@router.delete("/{interaction_id}", status_code=204, response_class=Response)
def delete_interaction(interaction_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    service.delete_interaction(db, user, interaction_id)
    return Response(status_code=204)

from typing import List

from fastapi import APIRouter, Depends, Response
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User
from app.schemas import BoardColumn, HistoryOut, LeadOut, MoveIn, StageCreate, StageOut, StageUpdate
from app.security import get_current_user, require_admin
from app.services import leads as lead_service
from app.services import pipeline as service

router = APIRouter(prefix="/api/pipeline", tags=["pipeline"])


@router.get("/stages", response_model=List[StageOut])
def list_stages(_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return service.ordered_stages(db)


@router.post("/stages", response_model=StageOut, status_code=201)
def create_stage(body: StageCreate, _admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    return service.create_stage(db, body)


@router.patch("/stages/{stage_id}", response_model=StageOut)
def update_stage(
    stage_id: int,
    body: StageUpdate,
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return service.update_stage(db, stage_id, body)


@router.delete("/stages/{stage_id}", status_code=204, response_class=Response)
def delete_stage(stage_id: int, _admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    service.delete_stage(db, stage_id)
    return Response(status_code=204)


@router.get("/board", response_model=List[BoardColumn])
def board(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return service.board(db, user)


@router.post("/leads/{lead_id}/move", response_model=LeadOut)
def move_lead(lead_id: int, body: MoveIn, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return lead_service.to_out(service.move_lead(db, user, lead_id, body))


@router.get("/leads/{lead_id}/history", response_model=List[HistoryOut])
def lead_history(lead_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return service.history(db, user, lead_id)

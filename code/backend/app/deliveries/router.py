import uuid

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.core.deps import require_roles
from app.core.models import Role, User
from app.deliveries import service
from app.deliveries.schemas import TaskOut

router = APIRouter(prefix="/deliveries", tags=["deliveries"])
volunteer_only = require_roles(Role.VOLUNTEER)


@router.get("/board", response_model=list[TaskOut])
def board(_: User = Depends(volunteer_only), db: Session = Depends(get_db)):
    return [service.to_out(t) for t in service.board(db)]


@router.get("/mine", response_model=list[TaskOut])
def mine(vol: User = Depends(volunteer_only), db: Session = Depends(get_db)):
    return [service.to_out(t) for t in service.mine(db, vol)]


@router.post("/{task_id}/claim", response_model=TaskOut)
def claim(task_id: uuid.UUID, vol: User = Depends(volunteer_only), db: Session = Depends(get_db)):
    return service.to_out(service.claim(db, vol, task_id))


@router.post("/{task_id}/release", response_model=TaskOut)
def release(task_id: uuid.UUID, vol: User = Depends(volunteer_only), db: Session = Depends(get_db)):
    return service.to_out(service.release(db, vol, task_id))


@router.post("/{task_id}/picked-up", response_model=TaskOut)
def picked_up(task_id: uuid.UUID, vol: User = Depends(volunteer_only), db: Session = Depends(get_db)):
    return service.to_out(service.picked_up(db, vol, task_id))


@router.post("/{task_id}/delivered", response_model=TaskOut)
def delivered(task_id: uuid.UUID, vol: User = Depends(volunteer_only), db: Session = Depends(get_db)):
    return service.to_out(service.delivered(db, vol, task_id))

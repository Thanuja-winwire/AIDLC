from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import DeliveryTask, User
from app.schemas import AssignRequest, PartnerOut, TaskOut
from app.security import get_current_user, require_roles

router = APIRouter(prefix="/api/tasks", tags=["tasks"])


@router.get("", response_model=List[TaskOut])
def list_tasks(
    mine: bool = False,
    order_id: Optional[int] = None,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    q = db.query(DeliveryTask)
    if user.role == "delivery_partner":
        q = q.filter(DeliveryTask.partner_id == user.id)  # partners only ever see their own
    elif user.role in ("staff", "admin"):
        if mine:
            q = q.filter(DeliveryTask.partner_id == user.id)
    else:
        raise HTTPException(status_code=403, detail="Forbidden")
    if order_id is not None:
        q = q.filter(DeliveryTask.order_id == order_id)
    return q.order_by(DeliveryTask.id).all()


@router.get("/partners", response_model=List[PartnerOut])
def list_partners(
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("staff", "admin")),
):
    return (
        db.query(User)
        .filter(User.role == "delivery_partner", User.is_active.is_(True))
        .order_by(User.name)
        .all()
    )


@router.post("/{task_id}/assign", response_model=TaskOut)
def assign_task(
    task_id: int,
    body: AssignRequest,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("staff", "admin")),
):
    task = db.get(DeliveryTask, task_id)
    if task is None:
        raise HTTPException(status_code=404, detail="Task not found")
    partner = db.get(User, body.partner_id)
    if partner is None or partner.role != "delivery_partner" or not partner.is_active:
        raise HTTPException(status_code=400, detail="Partner must be an active delivery partner")
    task.partner_id = partner.id  # reassignment simply replaces the previous partner
    task.status = "assigned"
    db.commit()
    db.refresh(task)
    return task

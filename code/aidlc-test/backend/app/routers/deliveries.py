from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import require_roles
from app.models.user import User
from app.schemas.task import MyTaskOut, TaskCompletedOut
from app.services import task_service

router = APIRouter(prefix="/deliveries", tags=["deliveries"])


@router.get(
    "/my",
    response_model=list[MyTaskOut],
    summary="List my assigned pickups and deliveries",
    description="Delivery partners see only tasks assigned to them, with customer contact and slot.",
)
def my_tasks(
    db: Session = Depends(get_db),
    partner: User = Depends(require_roles("delivery_partner")),
):
    return task_service.list_my_tasks(db, partner)


@router.post(
    "/{task_id}/complete",
    response_model=TaskCompletedOut,
    summary="Mark an assigned task completed",
    description=(
        "Pickup completion sets the order to Picked Up, delivery completion to Delivered. "
        "403 if the task belongs to another partner, 409 if already completed."
    ),
)
def complete(
    task_id: int,
    db: Session = Depends(get_db),
    partner: User = Depends(require_roles("delivery_partner")),
):
    return task_service.complete_task(db, partner, task_id)

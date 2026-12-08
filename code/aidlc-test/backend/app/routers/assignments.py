from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import require_roles
from app.models.user import User
from app.schemas.delivery import AssignmentIn, AssignmentOut, TaskKind
from app.services import delivery_service

router = APIRouter(prefix="/orders", tags=["assignments"])


@router.put(
    "/{order_id}/assignments/{kind}",
    response_model=AssignmentOut,
    summary="Assign or reassign a delivery partner",
    description=(
        "Staff/admin assign an active delivery partner to the order's pickup or delivery task. "
        "Reassigning is allowed until the task is completed (409). Non-partner or inactive users "
        "return 400; cancelled orders return 409."
    ),
)
def assign_partner(
    order_id: int,
    kind: TaskKind,
    body: AssignmentIn,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("staff", "admin")),
):
    return delivery_service.assign_partner(db, order_id, kind, body.partner_id)

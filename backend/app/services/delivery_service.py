from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.order import DeliveryTask, Order
from app.models.user import User


def _to_dict(task: DeliveryTask, partner: User) -> dict:
    return {
        "id": task.id,
        "order_id": task.order_id,
        "kind": task.kind,
        "partner_id": task.partner_id,
        "partner_name": partner.name,
        "is_completed": task.is_completed,
    }


def assign_partner(db: Session, order_id: int, kind: str, partner_id: int) -> dict:
    order = db.get(Order, order_id)
    if order is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Order not found")
    if order.status == "Cancelled":
        raise HTTPException(status.HTTP_409_CONFLICT, "Cannot assign a partner on a cancelled order")
    partner = db.get(User, partner_id)
    if partner is None or partner.role != "delivery_partner" or not partner.is_active:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Partner must be an active delivery partner")
    task = db.execute(
        select(DeliveryTask).where(DeliveryTask.order_id == order_id, DeliveryTask.kind == kind)
    ).scalar_one_or_none()
    if task is None:
        task = DeliveryTask(order_id=order_id, kind=kind)
        db.add(task)
    elif task.is_completed:
        raise HTTPException(status.HTTP_409_CONFLICT, f"The {kind} task is already completed")
    task.partner_id = partner_id
    db.commit()
    db.refresh(task)
    return _to_dict(task, partner)

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.order import DeliveryTask, Order
from app.models.user import User, utcnow

# Order status set when a task of that kind is completed.
STATUS_AFTER = {"pickup": "Picked Up", "delivery": "Delivered"}


def _view(task: DeliveryTask, order: Order, customer: User | None) -> dict:
    if task.kind == "pickup":
        slot_date, slot_window = order.pickup_date, order.pickup_window
    else:
        slot_date, slot_window = order.delivery_date, order.delivery_window
    return {
        "id": task.id,
        "order_id": task.order_id,
        "kind": task.kind,
        "is_completed": task.is_completed,
        "completed_at": task.completed_at,
        "order_status": order.status,
        "customer_name": customer.name if customer else "Unknown customer",
        "customer_phone": customer.phone if customer else None,
        "customer_address": customer.address if customer else None,
        "slot_date": slot_date,
        "slot_window": slot_window,
    }


def list_my_tasks(db: Session, partner: User) -> list[dict]:
    """Only tasks assigned to this partner, open tasks first."""
    rows = db.execute(
        select(DeliveryTask, Order, User)
        .join(Order, Order.id == DeliveryTask.order_id)
        .join(User, User.id == Order.customer_id, isouter=True)
        .where(DeliveryTask.partner_id == partner.id)
        .order_by(DeliveryTask.is_completed, Order.pickup_date, DeliveryTask.id)
    ).all()
    return [_view(t, o, c) for t, o, c in rows]


def complete_task(db: Session, partner: User, task_id: int) -> dict:
    task = db.get(DeliveryTask, task_id)
    if task is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Task not found")
    if task.partner_id != partner.id:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "This task is not assigned to you")
    if task.is_completed:
        raise HTTPException(status.HTTP_409_CONFLICT, "This task is already completed")
    order = db.get(Order, task.order_id)
    task.is_completed = True
    task.completed_at = utcnow()
    order.status = STATUS_AFTER[task.kind]
    db.commit()
    db.refresh(task)
    db.refresh(order)
    result = _view(task, order, None)
    return {k: result[k] for k in ("id", "order_id", "kind", "is_completed", "completed_at", "order_status")}

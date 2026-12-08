"""Scheduling rules (BR-12, BR-13, BR-15)."""

from datetime import date

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.order import DeliveryTask, Order
from app.services.order_status import TERMINAL, get_order_or_404

WINDOWS = ("Morning", "Afternoon", "Evening")


def validate_slots(pickup_date: date, pickup_window: str, delivery_date: date, delivery_window: str) -> None:
    """Raise 400 when a window is unknown, a date is in the past, or delivery is before pickup."""
    for window in (pickup_window, delivery_window):
        if window not in WINDOWS:
            raise HTTPException(status.HTTP_400_BAD_REQUEST, "Window must be Morning, Afternoon or Evening")
    today = date.today()
    if pickup_date < today or delivery_date < today:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Dates must not be in the past")
    if delivery_date < pickup_date:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Delivery date must be on or after the pickup date")


def reschedule(
    db: Session,
    order_id: int,
    pickup_date: date,
    pickup_window: str,
    delivery_date: date,
    delivery_window: str,
) -> Order:
    order = get_order_or_404(db, order_id)
    if order.status in TERMINAL:
        raise HTTPException(status.HTTP_409_CONFLICT, f"A {order.status} order cannot be rescheduled")
    validate_slots(pickup_date, pickup_window, delivery_date, delivery_window)

    pickup_done = db.execute(
        select(DeliveryTask.id).where(
            DeliveryTask.order_id == order.id, DeliveryTask.kind == "pickup", DeliveryTask.is_completed.is_(True)
        )
    ).first()
    if pickup_done and (pickup_date != order.pickup_date or pickup_window != order.pickup_window):
        raise HTTPException(status.HTTP_409_CONFLICT, "The pickup is already done, so the pickup slot cannot change")

    order.pickup_date, order.pickup_window = pickup_date, pickup_window
    order.delivery_date, order.delivery_window = delivery_date, delivery_window
    db.commit()
    db.refresh(order)
    return order

from sqlalchemy.orm import Session

from ..models import Order, OrderStatusHistory, User, utc_now

FLOW = ["placed", "picked_up", "processing", "ready", "out_for_delivery", "delivered"]
STATUSES = FLOW + ["cancelled"]
CANCELLABLE = {"placed", "picked_up"}


class InvalidTransition(ValueError):
    pass


def allowed_next(current: str) -> list:
    """Statuses an order may move to from `current`."""
    if current not in FLOW:  # delivered/cancelled handled below; cancelled is terminal
        return []
    nxt = []
    i = FLOW.index(current)
    if i + 1 < len(FLOW):
        nxt.append(FLOW[i + 1])
    if current in CANCELLABLE:
        nxt.append("cancelled")
    return nxt


def change_status(db: Session, user: User, order: Order, new_status: str, note=None) -> Order:
    if new_status not in STATUSES:
        raise InvalidTransition(f"Unknown status '{new_status}'")
    if new_status not in allowed_next(order.status):
        raise InvalidTransition(
            f"Cannot change status from '{order.status}' to '{new_status}'"
        )
    order.status = new_status
    db.add(
        OrderStatusHistory(
            order_id=order.id,
            status=new_status,
            changed_by=user.id,
            note=note,
            changed_at=utc_now(),
        )
    )
    db.commit()
    db.refresh(order)
    return order

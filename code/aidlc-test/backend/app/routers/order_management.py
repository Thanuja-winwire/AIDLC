from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import require_roles
from app.models.order import Order
from app.models.user import User
from app.schemas.order_management import (
    CustomerCreate,
    CustomerOut,
    OrderManagementOut,
    ScheduleUpdate,
    StaffOrderCreate,
    StatusChange,
)
from app.services import order_schedule, order_status, staff_order_service

router = APIRouter(tags=["order-management"])

_staff = require_roles("staff", "admin")
_errors = {
    400: {"description": "Invalid input"},
    401: {"description": "Not authenticated"},
    403: {"description": "Staff or admin only"},
    404: {"description": "Not found"},
    409: {"description": "Not allowed in the current state"},
}


def _out(db: Session, order: Order) -> OrderManagementOut:
    return OrderManagementOut(
        id=order.id,
        customer_id=order.customer_id,
        status=order.status,
        pickup_date=order.pickup_date,
        pickup_window=order.pickup_window,
        delivery_date=order.delivery_date,
        delivery_window=order.delivery_window,
        total=float(order.total or 0),
        notes=order.notes,
        allowed_next=order_status.allowed_next(order.status),
        history=order_status.history(db, order.id),
    )


@router.post(
    "/orders/{order_id}/status",
    response_model=OrderManagementOut,
    summary="Change an order's status",
    description="Moves the order to the next status or to Cancelled and records who changed it. Invalid moves return 409.",
    responses=_errors,
)
def change_status(order_id: int, body: StatusChange, db: Session = Depends(get_db), user: User = Depends(_staff)):
    return _out(db, order_status.change_status(db, order_id, body.status, user, body.note))


@router.put(
    "/orders/{order_id}/schedule",
    response_model=OrderManagementOut,
    summary="Reschedule an order",
    description="Changes pickup and delivery slots of an open order. Delivered or Cancelled orders and a done pickup slot return 409.",
    responses=_errors,
)
def reschedule(order_id: int, body: ScheduleUpdate, db: Session = Depends(get_db), _: User = Depends(_staff)):
    order = order_schedule.reschedule(
        db, order_id, body.pickup_date, body.pickup_window, body.delivery_date, body.delivery_window
    )
    return _out(db, order)


@router.get(
    "/manage/customers",
    response_model=list[CustomerOut],
    summary="List customers",
    description="Active customers, optionally filtered by name or email, for the order form.",
    responses=_errors,
)
def list_customers(
    search: str | None = Query(default=None, max_length=100),
    db: Session = Depends(get_db),
    _: User = Depends(_staff),
):
    return staff_order_service.list_customers(db, search)


@router.post(
    "/manage/customers",
    response_model=CustomerOut,
    status_code=status.HTTP_201_CREATED,
    summary="Register a customer",
    description="Creates a customer account. A duplicate email returns 409; a short password returns 400.",
    responses=_errors,
)
def register_customer(body: CustomerCreate, db: Session = Depends(get_db), _: User = Depends(_staff)):
    return staff_order_service.register_customer(db, body.name, body.email, body.password, body.phone, body.address)


@router.post(
    "/manage/orders",
    response_model=OrderManagementOut,
    status_code=status.HTTP_201_CREATED,
    summary="Create an order for a customer",
    description="Staff create an order with priced items, slots and unassigned pickup and delivery tasks.",
    responses=_errors,
)
def create_order(body: StaffOrderCreate, db: Session = Depends(get_db), staff: User = Depends(_staff)):
    order = staff_order_service.create_order_for_customer(
        db,
        staff,
        body.customer_id,
        [(i.service_id, i.quantity) for i in body.items],
        body.pickup_date,
        body.pickup_window,
        body.delivery_date,
        body.delivery_window,
        body.notes,
    )
    return _out(db, order)

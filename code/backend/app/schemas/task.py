from datetime import date, datetime

from pydantic import BaseModel


class MyTaskOut(BaseModel):
    id: int
    order_id: int
    kind: str  # pickup|delivery
    is_completed: bool
    completed_at: datetime | None = None
    order_status: str
    customer_name: str
    customer_phone: str | None = None
    customer_address: str | None = None
    slot_date: date | None = None
    slot_window: str | None = None


class TaskCompletedOut(BaseModel):
    id: int
    order_id: int
    kind: str
    is_completed: bool
    completed_at: datetime | None = None
    order_status: str

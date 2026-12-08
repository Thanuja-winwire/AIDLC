from datetime import date, datetime

from pydantic import BaseModel, Field


class StatusChange(BaseModel):
    status: str
    note: str | None = Field(default=None, max_length=500)


class ScheduleUpdate(BaseModel):
    pickup_date: date
    pickup_window: str
    delivery_date: date
    delivery_window: str


class CustomerCreate(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    email: str = Field(max_length=255)
    password: str
    phone: str | None = Field(default=None, max_length=30)
    address: str | None = Field(default=None, max_length=500)


class CustomerOut(BaseModel):
    id: int
    name: str
    email: str
    phone: str | None = None
    address: str | None = None

    model_config = {"from_attributes": True}


class StaffOrderItem(BaseModel):
    service_id: int
    quantity: int = Field(ge=1, le=100)


class StaffOrderCreate(BaseModel):
    customer_id: int
    items: list[StaffOrderItem]
    pickup_date: date
    pickup_window: str
    delivery_date: date
    delivery_window: str
    notes: str | None = Field(default=None, max_length=1000)


class HistoryEntry(BaseModel):
    id: int
    status: str
    changed_by: int | None = None
    note: str | None = None
    changed_at: datetime

    model_config = {"from_attributes": True}


class OrderManagementOut(BaseModel):
    id: int
    customer_id: int
    status: str
    pickup_date: date | None = None
    pickup_window: str | None = None
    delivery_date: date | None = None
    delivery_window: str | None = None
    total: float
    notes: str | None = None
    allowed_next: list[str] = []
    history: list[HistoryEntry] = []

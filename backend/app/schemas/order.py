from datetime import date, datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field


class OrderItemCreate(BaseModel):
    service_id: int
    quantity: Decimal


class OrderCreate(BaseModel):
    items: list[OrderItemCreate] = Field(default_factory=list)
    pickup_date: date
    pickup_window: str
    delivery_date: date
    delivery_window: str


class OrderItemOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    service_id: int
    service_name: str
    quantity: Decimal
    unit_price: Decimal
    line_total: Decimal


class OrderOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    customer_id: int
    status: str
    pickup_date: date
    pickup_window: str
    delivery_date: date
    delivery_window: str
    total: Decimal
    created_at: datetime
    items: list[OrderItemOut]

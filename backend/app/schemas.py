from decimal import Decimal
from typing import List, Optional

from pydantic import BaseModel, ConfigDict, Field


class OrderItemIn(BaseModel):
    service_id: int
    quantity: Decimal = Field(gt=0)


class OrderCreate(BaseModel):
    customer_id: Optional[int] = None
    items: List[OrderItemIn] = Field(default_factory=list)
    pickup_date: Optional[str] = None
    pickup_slot_id: Optional[int] = None
    delivery_date: Optional[str] = None
    delivery_slot_id: Optional[int] = None


class OrderItemOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    service_id: int
    service_name: str
    unit_price: Decimal
    quantity: Decimal
    line_total: Decimal


class OrderHistoryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    status: str
    note: Optional[str] = None
    changed_at: Optional[str] = None


class OrderOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    customer_id: int
    status: str
    total: Decimal
    payment_state: str
    pickup_date: Optional[str] = None
    pickup_slot_id: Optional[int] = None
    delivery_date: Optional[str] = None
    delivery_slot_id: Optional[int] = None
    created_at: Optional[str] = None
    items: List[OrderItemOut] = Field(default_factory=list)
    history: List[OrderHistoryOut] = Field(default_factory=list)

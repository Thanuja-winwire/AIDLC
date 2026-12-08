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
    """Response of POST /api/orders (US-2)."""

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


class StatusHistoryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    status: str
    note: str
    changed_at: datetime


class PaymentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    amount: Decimal
    method: str
    reference: str
    paid_at: datetime


class PaymentSummaryOut(BaseModel):
    total: Decimal
    amount_paid: Decimal
    balance: Decimal
    state: str  # Unpaid | Partial | Paid
    payments: list[PaymentOut]


class OrderSummaryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    status: str
    pickup_date: date
    pickup_window: str
    delivery_date: date
    delivery_window: str
    total: Decimal
    created_at: datetime
    payment_state: str = "Unpaid"


class OrderDetailOut(OrderSummaryOut):
    notes: str
    items: list[OrderItemOut]
    history: list[StatusHistoryOut]
    amount_paid: Decimal
    balance: Decimal

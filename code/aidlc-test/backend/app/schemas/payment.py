from datetime import datetime
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class PaymentCreate(BaseModel):
    amount: Decimal = Field(gt=0, max_digits=10, decimal_places=2, description="Amount received, greater than 0")
    method: Literal["cash", "upi", "card"]
    reference: str | None = Field(default=None, max_length=100, description="Optional transaction reference")


class PaymentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    order_id: int
    amount: float
    method: str
    reference: str | None
    paid_at: datetime
    recorded_by: int | None


class PaymentResult(BaseModel):
    payment: PaymentOut
    amount_paid: float
    balance: float
    payment_status: Literal["Unpaid", "Partially Paid", "Paid"]

from typing import List, Optional

from pydantic import BaseModel


class StatusChange(BaseModel):
    status: str
    note: Optional[str] = None


class HistoryOut(BaseModel):
    status: str
    changed_by_name: Optional[str] = None
    note: Optional[str] = None
    changed_at: str


class OrderOut(BaseModel):
    id: int
    customer_id: int
    customer_name: Optional[str] = None
    status: str
    total: float
    payment_state: str
    pickup_date: Optional[str] = None
    delivery_date: Optional[str] = None
    created_at: Optional[str] = None
    history: List[HistoryOut] = []

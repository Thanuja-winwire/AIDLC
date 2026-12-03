from typing import Optional

from pydantic import BaseModel


class UserOut(BaseModel):
    id: int
    name: str
    email: str
    role: str

    model_config = {"from_attributes": True}


class OrderListItem(BaseModel):
    id: int
    customer_id: int
    customer_name: str
    status: str
    total: float
    payment_state: str
    assigned_partner_name: Optional[str] = None
    pickup_date: Optional[str] = None
    delivery_date: Optional[str] = None
    created_at: Optional[str] = None

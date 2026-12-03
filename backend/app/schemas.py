from typing import Literal, Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field

Role = Literal["admin", "staff", "delivery_partner", "customer"]
ManagedRole = Literal["staff", "delivery_partner"]


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    email: str
    phone: str
    role: Role
    is_active: bool


class UserCreate(BaseModel):
    name: str = Field(min_length=1)
    email: EmailStr
    phone: str = Field(min_length=1)
    password: str = Field(min_length=8)
    role: ManagedRole


class UserUpdate(BaseModel):
    is_active: Optional[bool] = None
    name: Optional[str] = Field(default=None, min_length=1)
    phone: Optional[str] = Field(default=None, min_length=1)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class AuthUser(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    email: str
    role: Role


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: AuthUser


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


class FeedbackCreate(BaseModel):
    # Range is checked in the router so an out-of-range rating returns 400, not 422.
    order_id: int
    rating: int
    comment: Optional[str] = None


class FeedbackOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    order_id: int
    customer_id: int
    rating: int
    comment: Optional[str] = None
    created_at: Optional[str] = None


# --- US-15: Place an order ---
from datetime import date as _date  # noqa: E402
from decimal import Decimal as _Decimal  # noqa: E402
from typing import List as _List, Optional as _Optional  # noqa: E402

from pydantic import BaseModel as _BaseModel, ConfigDict as _ConfigDict, Field as _Field  # noqa: E402


class OrderItemIn(_BaseModel):
    service_id: int
    quantity: _Decimal = _Field(gt=0)


class OrderCreate(_BaseModel):
    items: _List[OrderItemIn]
    customer_id: _Optional[int] = None
    pickup_date: _Optional[_date] = None
    pickup_slot_id: _Optional[int] = None
    delivery_date: _Optional[_date] = None
    delivery_slot_id: _Optional[int] = None


class OrderItemOut(_BaseModel):
    model_config = _ConfigDict(from_attributes=True)
    id: int
    service_id: int
    service_name: str
    unit_price: float
    quantity: float
    line_total: float


class OrderCreated(_BaseModel):
    id: int
    customer_id: int
    status: str
    total: float
    payment_state: str
    items: _List[OrderItemOut]


class ActiveService(_BaseModel):
    model_config = _ConfigDict(from_attributes=True)
    id: int
    name: str
    price: float

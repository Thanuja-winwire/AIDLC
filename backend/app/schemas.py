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


class FeedbackOut(BaseModel):
    id: int
    order_id: int
    customer_name: str
    rating: int
    comment: Optional[str] = None
    created_at: Optional[str] = None


class OrderListItem(BaseModel):
    id: int
    customer_id: int
    customer_name: str = ""
    status: str
    total: float
    payment_state: str
    assigned_partner_name: Optional[str] = None
    pickup_date: Optional[str] = None
    delivery_date: Optional[str] = None
    created_at: Optional[str] = None

"""Pydantic request/response schemas."""
from datetime import datetime, timezone
from decimal import Decimal
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.models import (
    PaymentMethod, PaymentStatus, ReservationStatus, Role, SlotStatus,
    ViolationStatus, ViolationType, VehicleType,
)


def _to_naive_utc(v: datetime) -> datetime:
    if v.tzinfo is not None:
        return v.astimezone(timezone.utc).replace(tzinfo=None)
    return v


class ORMModel(BaseModel):
    model_config = ConfigDict(from_attributes=True)


# ---- Auth / users ----
class LoginRequest(BaseModel):
    username: str
    password: str


class RegisterRequest(BaseModel):
    username: str = Field(min_length=3, max_length=50)
    password: str = Field(min_length=8, max_length=100)
    full_name: str = Field(min_length=1, max_length=100)


class UserCreate(RegisterRequest):
    role: Role


class UserUpdate(BaseModel):
    full_name: Optional[str] = Field(default=None, min_length=1, max_length=100)
    role: Optional[Role] = None
    is_active: Optional[bool] = None
    password: Optional[str] = Field(default=None, min_length=8, max_length=100)


class UserOut(ORMModel):
    id: int
    username: str
    full_name: str
    role: Role
    is_active: bool
    created_at: datetime


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


# ---- Inventory ----
class AreaCreate(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    location: str = Field(default="", max_length=200)
    capacity: int = Field(gt=0)


class AreaUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=100)
    location: Optional[str] = Field(default=None, max_length=200)
    capacity: Optional[int] = Field(default=None, gt=0)


class AreaOut(ORMModel):
    id: int
    name: str
    location: str
    capacity: int
    slot_count: int = 0


class SlotCreate(BaseModel):
    area_id: int
    number: str = Field(min_length=1, max_length=20)
    vehicle_type: VehicleType


class SlotUpdate(BaseModel):
    number: Optional[str] = Field(default=None, min_length=1, max_length=20)
    vehicle_type: Optional[VehicleType] = None
    out_of_service: Optional[bool] = None


class SlotOut(BaseModel):
    id: int
    area_id: int
    number: str
    vehicle_type: VehicleType
    status: SlotStatus  # includes derived "reserved"


# ---- Vehicles ----
class VehicleCreate(BaseModel):
    plate_number: str = Field(min_length=1, max_length=20)
    vehicle_type: VehicleType
    owner_id: Optional[int] = None  # staff only; customers always own their vehicles


class VehicleUpdate(BaseModel):
    plate_number: Optional[str] = Field(default=None, min_length=1, max_length=20)
    vehicle_type: Optional[VehicleType] = None


class VehicleOut(ORMModel):
    id: int
    plate_number: str
    vehicle_type: VehicleType
    owner_id: int


# ---- Reservations ----
class ReservationCreate(BaseModel):
    slot_id: int
    vehicle_id: int
    start_time: datetime
    end_time: datetime

    @field_validator("start_time", "end_time")
    @classmethod
    def _naive_utc(cls, v: datetime) -> datetime:
        return _to_naive_utc(v)


class ReservationOut(ORMModel):
    id: int
    slot_id: int
    vehicle_id: int
    customer_id: int
    start_time: datetime
    end_time: datetime
    status: ReservationStatus
    created_at: datetime
    slot_number: str = ""
    area_id: int = 0
    plate_number: str = ""


# ---- Sessions / payments ----
class EntryRequest(BaseModel):
    vehicle_id: int
    slot_id: int


class SessionOut(BaseModel):
    id: int
    vehicle_id: int
    plate_number: str
    slot_id: int
    slot_number: str
    area_id: int
    reservation_id: Optional[int] = None
    entry_time: datetime
    exit_time: Optional[datetime] = None
    fee_amount: Optional[Decimal] = None
    payment_status: PaymentStatus
    outstanding: Decimal = Decimal("0.00")


class PaymentCreate(BaseModel):
    amount: Decimal = Field(gt=0)
    method: PaymentMethod


class PaymentOut(ORMModel):
    id: int
    session_id: Optional[int] = None
    violation_id: Optional[int] = None
    amount: Decimal
    method: PaymentMethod
    paid_at: datetime
    recorded_by: int


# ---- Rates ----
class RateUpdate(BaseModel):
    hourly_rate: Decimal = Field(ge=0, max_digits=10, decimal_places=2)


class RateOut(ORMModel):
    vehicle_type: VehicleType
    hourly_rate: Decimal


# ---- Violations ----
class ViolationCreate(BaseModel):
    vehicle_id: int
    type: ViolationType
    notes: str = Field(default="", max_length=500)
    fine_amount: Decimal = Field(ge=0, max_digits=10, decimal_places=2)


class ViolationOut(ORMModel):
    id: int
    vehicle_id: int
    type: ViolationType
    notes: str
    fine_amount: Decimal
    status: ViolationStatus
    logged_at: datetime
    logged_by: int
    plate_number: str = ""


# ---- Reports ----
class OccupancyOut(BaseModel):
    area_id: int
    area_name: str
    total: int
    occupied: int
    reserved: int
    out_of_service: int
    available: int
    occupancy_pct: float


class RangeReportRow(BaseModel):
    area_id: int
    area_name: str
    entries: int
    exits: int
    fee_revenue: Decimal
    fine_revenue: Decimal
    violations: int

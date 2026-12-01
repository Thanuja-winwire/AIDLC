import re
from datetime import datetime
from decimal import Decimal
from typing import Annotated

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator

from .models import (
    PaymentMethod,
    RecordStatus,
    ReservationStatus,
    Role,
    SlotStatus,
    ViolationStatus,
    ViolationType,
    VehicleType,
)

Money = Annotated[Decimal, Field(ge=0, max_digits=10, decimal_places=2)]
PositiveMoney = Annotated[Decimal, Field(gt=0, max_digits=10, decimal_places=2)]


def normalize_plate(value: str) -> str:
    return re.sub(r"[\s\-]", "", value).upper()


def validate_password_strength(value: str) -> str:
    """BR-4: min 8 chars, at least one letter and one digit."""
    if len(value) < 8 or len(value) > 128:
        raise ValueError("Password must be 8-128 characters")
    if not re.search(r"[A-Za-z]", value) or not re.search(r"\d", value):
        raise ValueError("Password must contain a letter and a digit")
    return value


class ORM(BaseModel):
    model_config = ConfigDict(from_attributes=True)


# ---- Auth / users ----
class RegisterIn(BaseModel):
    email: EmailStr
    password: str
    full_name: str = Field(min_length=1, max_length=120)

    _pw = field_validator("password")(validate_password_strength)


class LoginIn(BaseModel):
    email: EmailStr
    password: str = Field(max_length=128)


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: "UserOut"


class UserOut(ORM):
    id: int
    email: str
    full_name: str
    role: Role
    is_active: bool


class UserCreate(BaseModel):
    email: EmailStr
    password: str
    full_name: str = Field(min_length=1, max_length=120)
    role: Role

    _pw = field_validator("password")(validate_password_strength)


class UserUpdate(BaseModel):
    full_name: str | None = Field(default=None, min_length=1, max_length=120)
    role: Role | None = None
    is_active: bool | None = None


TokenOut.model_rebuild()


# ---- Areas / slots ----
class AreaCreate(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    location: str = Field(default="", max_length=200)
    capacity: int = Field(ge=1, le=100000)
    supported_vehicle_types: list[VehicleType] = Field(
        default_factory=lambda: list(VehicleType), min_length=1
    )


class AreaUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=100)
    location: str | None = Field(default=None, max_length=200)
    capacity: int | None = Field(default=None, ge=1, le=100000)
    supported_vehicle_types: list[VehicleType] | None = Field(default=None, min_length=1)
    is_active: bool | None = None


class AreaOut(ORM):
    id: int
    name: str
    location: str
    capacity: int
    supported_vehicle_types: list[str]
    is_active: bool


class SlotCreate(BaseModel):
    number: str = Field(min_length=1, max_length=20)
    vehicle_type: VehicleType = VehicleType.CAR


class SlotUpdate(BaseModel):
    number: str | None = Field(default=None, min_length=1, max_length=20)
    vehicle_type: VehicleType | None = None
    status: SlotStatus | None = None
    is_active: bool | None = None


class SlotOut(ORM):
    id: int
    area_id: int
    number: str
    vehicle_type: VehicleType
    status: SlotStatus
    is_active: bool


class AreaAvailability(BaseModel):
    area_id: int
    area_name: str
    total: int
    available: int
    occupied: int
    reserved: int
    out_of_service: int
    by_vehicle_type: dict[str, int]  # available slots per vehicle type


# ---- Vehicles ----
class VehicleCreate(BaseModel):
    plate: str = Field(min_length=2, max_length=20)
    vehicle_type: VehicleType
    make: str = Field(default="", max_length=60)
    model: str = Field(default="", max_length=60)

    @field_validator("plate")
    @classmethod
    def _plate(cls, v: str) -> str:
        v = normalize_plate(v)
        if not re.fullmatch(r"[A-Z0-9]{2,15}", v):
            raise ValueError("Plate must be letters/digits only")
        return v


class VehicleOut(ORM):
    id: int
    plate: str
    vehicle_type: VehicleType
    make: str
    model: str
    owner_id: int | None
    is_walk_in: bool


# ---- Reservations ----
class ReservationCreate(BaseModel):
    vehicle_id: int
    slot_id: int
    start_time: datetime
    end_time: datetime


class ReservationOut(ORM):
    id: int
    customer_id: int
    vehicle_id: int
    slot_id: int
    start_time: datetime
    end_time: datetime
    status: ReservationStatus


# ---- Parking ----
class EntryIn(BaseModel):
    plate: str = Field(min_length=2, max_length=20)
    vehicle_type: VehicleType | None = None
    slot_id: int | None = None
    reservation_id: int | None = None

    @field_validator("plate")
    @classmethod
    def _plate(cls, v: str) -> str:
        return normalize_plate(v)


class ExitIn(BaseModel):
    confirm_unpaid: bool = False
    payment_amount: PositiveMoney | None = None
    payment_method: PaymentMethod | None = None
    reference: str = Field(default="", max_length=80)


class PaymentIn(BaseModel):
    amount: PositiveMoney
    method: PaymentMethod
    reference: str = Field(default="", max_length=80)


class PaymentOut(ORM):
    id: int
    parking_record_id: int
    amount: Decimal
    method: PaymentMethod
    reference: str
    paid_at: datetime


class RecordOut(ORM):
    id: int
    vehicle_id: int
    plate: str
    slot_id: int
    slot_number: str
    reservation_id: int | None
    entry_time: datetime
    exit_time: datetime | None
    fee_amount: Decimal | None
    amount_paid: Decimal
    balance: Decimal
    status: RecordStatus


# ---- Tariffs ----
class TariffIn(BaseModel):
    vehicle_type: VehicleType
    first_hour_rate: Money
    additional_hour_rate: Money
    daily_max: Money

    @field_validator("daily_max")
    @classmethod
    def _max(cls, v, info):
        first = info.data.get("first_hour_rate")
        if first is not None and v < first:
            raise ValueError("daily_max must be >= first_hour_rate")
        return v


class TariffOut(ORM):
    id: int
    vehicle_type: VehicleType
    first_hour_rate: Decimal
    additional_hour_rate: Decimal
    daily_max: Decimal
    is_active: bool
    effective_from: datetime


# ---- Violations ----
class ViolationCreate(BaseModel):
    plate: str = Field(min_length=2, max_length=20)
    parking_record_id: int | None = None
    violation_type: ViolationType
    notes: str = Field(default="", max_length=1000)
    fine_amount: Money

    @field_validator("plate")
    @classmethod
    def _plate(cls, v: str) -> str:
        return normalize_plate(v)


class ViolationStatusIn(BaseModel):
    status: ViolationStatus
    notes: str = Field(default="", max_length=1000)


class ViolationOut(ORM):
    id: int
    vehicle_id: int
    plate: str
    parking_record_id: int | None
    violation_type: ViolationType
    notes: str
    fine_amount: Decimal
    status: ViolationStatus
    created_at: datetime


# ---- Audit ----
class AuditOut(ORM):
    id: int
    actor_id: int | None
    action: str
    entity_type: str
    entity_id: int | None
    details: str
    timestamp: datetime

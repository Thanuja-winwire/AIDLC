from datetime import date, datetime, timezone
from decimal import Decimal
from typing import Annotated, Literal, Optional

from pydantic import BaseModel, BeforeValidator, ConfigDict, Field, PlainSerializer, field_validator

from .security import validate_password

VehicleType = Literal["CAR", "MOTORCYCLE", "TRUCK"]
RoleName = Literal["ADMIN", "ATTENDANT", "CUSTOMER"]
PayMethod = Literal["CASH", "CARD", "OTHER"]
ViolationType = Literal["OVERSTAY", "WRONG_SLOT", "NO_RESERVATION", "OTHER"]
EMAIL_RE = r"^[^@\s]+@[^@\s]+\.[^@\s]+$"


def _to_naive_utc(v):
    if v is None:
        return v
    if isinstance(v, str):
        v = datetime.fromisoformat(v.replace("Z", "+00:00"))
    if isinstance(v, datetime) and v.tzinfo is not None:
        v = v.astimezone(timezone.utc).replace(tzinfo=None)
    return v


UTCDateTime = Annotated[
    datetime, BeforeValidator(_to_naive_utc),
    PlainSerializer(lambda v: v.isoformat() + "Z", return_type=str, when_used="json")]
Money = Annotated[
    Decimal, Field(max_digits=10, decimal_places=2),
    PlainSerializer(lambda v: float(v), return_type=float, when_used="json")]


class ORM(BaseModel):
    model_config = ConfigDict(from_attributes=True)


# ---- auth / users
class RegisterIn(BaseModel):
    email: str = Field(max_length=254, pattern=EMAIL_RE)
    password: str
    full_name: str = Field(min_length=1, max_length=120)

    @field_validator("email")
    @classmethod
    def _email(cls, v):
        return v.strip().lower()

    @field_validator("password")
    @classmethod
    def _pw(cls, v):
        return validate_password(v)


class LoginIn(BaseModel):
    email: str = Field(max_length=254)
    password: str = Field(max_length=200)


class UserCreate(RegisterIn):
    role: RoleName


class UserUpdate(BaseModel):
    full_name: Optional[str] = Field(default=None, min_length=1, max_length=120)
    role: Optional[RoleName] = None
    is_active: Optional[bool] = None
    password: Optional[str] = None

    @field_validator("password")
    @classmethod
    def _pw(cls, v):
        return validate_password(v) if v is not None else v


class UserOut(ORM):
    id: int
    email: str
    full_name: str
    role: str
    is_active: bool


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


# ---- areas / slots
class AreaIn(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    location: str = Field(default="", max_length=200)
    capacity: int = Field(ge=1, le=100000)
    supported_vehicle_types: list[VehicleType] = Field(min_length=1)


class AreaUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=100)
    location: Optional[str] = Field(default=None, max_length=200)
    capacity: Optional[int] = Field(default=None, ge=1, le=100000)
    supported_vehicle_types: Optional[list[VehicleType]] = Field(default=None, min_length=1)
    is_active: Optional[bool] = None


class AreaOut(BaseModel):
    id: int
    name: str
    location: str
    capacity: int
    supported_vehicle_types: list[str]
    is_active: bool
    slot_count: int


class SlotIn(BaseModel):
    number: str = Field(min_length=1, max_length=20)
    vehicle_type: VehicleType


class SlotUpdate(BaseModel):
    number: Optional[str] = Field(default=None, min_length=1, max_length=20)
    vehicle_type: Optional[VehicleType] = None
    status: Optional[Literal["AVAILABLE", "OUT_OF_SERVICE"]] = None


class SlotOut(BaseModel):
    id: int
    area_id: int
    area_name: str
    number: str
    vehicle_type: str
    status: str


# ---- vehicles
class VehicleIn(BaseModel):
    plate: str = Field(min_length=2, max_length=20)
    vehicle_type: VehicleType
    make: str = Field(default="", max_length=60)
    model: str = Field(default="", max_length=60)


class VehicleOut(ORM):
    id: int
    plate: str
    vehicle_type: str
    make: str
    model: str
    owner_id: Optional[int]
    is_walk_in: bool


# ---- reservations
class ReservationIn(BaseModel):
    vehicle_id: int
    slot_id: int
    start_time: UTCDateTime
    end_time: UTCDateTime


class ReservationOut(BaseModel):
    id: int
    customer_id: int
    vehicle_id: int
    plate: str
    slot_id: int
    slot_number: str
    area_name: str
    start_time: UTCDateTime
    end_time: UTCDateTime
    status: str


# ---- parking
class EntryIn(BaseModel):
    plate: str = Field(min_length=2, max_length=20)
    vehicle_type: Optional[VehicleType] = None
    slot_id: Optional[int] = None
    reservation_id: Optional[int] = None


class PaymentIn(BaseModel):
    amount: Money = Field(gt=0)
    method: PayMethod
    reference: str = Field(default="", max_length=100)


class ExitIn(BaseModel):
    confirm_unpaid: bool = False
    payment: Optional[PaymentIn] = None


class PaymentOut(ORM):
    id: int
    amount: Money
    method: str
    reference: str
    paid_at: UTCDateTime


class RecordOut(BaseModel):
    id: int
    vehicle_id: int
    plate: str
    vehicle_type: str
    slot_id: int
    slot_number: str
    area_name: str
    reservation_id: Optional[int]
    entry_time: UTCDateTime
    exit_time: Optional[UTCDateTime]
    fee_amount: Optional[Money]
    amount_paid: Money
    balance: Optional[Money]
    status: str
    payments: list[PaymentOut] = []


class FeePreviewOut(BaseModel):
    record_id: int
    hours_billed: int
    fee_amount: Money


# ---- tariffs
class TariffIn(BaseModel):
    first_hour_rate: Money = Field(ge=0)
    additional_hour_rate: Money = Field(ge=0)
    daily_max: Money = Field(ge=0)


class TariffOut(ORM):
    id: int
    vehicle_type: str
    first_hour_rate: Money
    additional_hour_rate: Money
    daily_max: Money
    is_active: bool
    effective_from: UTCDateTime


# ---- violations
class ViolationIn(BaseModel):
    plate: str = Field(min_length=2, max_length=20)
    vehicle_type: Optional[VehicleType] = None
    violation_type: ViolationType
    notes: str = Field(default="", max_length=500)
    fine_amount: Money = Field(ge=0)
    parking_record_id: Optional[int] = None


class WaiveIn(BaseModel):
    notes: str = Field(min_length=1, max_length=500)


class ViolationOut(BaseModel):
    id: int
    vehicle_id: int
    plate: str
    parking_record_id: Optional[int]
    violation_type: str
    notes: str
    fine_amount: Money
    status: str
    issued_by: int
    resolved_by: Optional[int]
    resolved_at: Optional[UTCDateTime]
    created_at: UTCDateTime


# ---- audit
class AuditOut(BaseModel):
    id: int
    actor_id: Optional[int]
    actor_email: Optional[str]
    action: str
    entity_type: str
    entity_id: Optional[int]
    details: str
    timestamp: UTCDateTime


class DateRange(BaseModel):
    date_from: date
    date_to: date

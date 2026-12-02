from datetime import datetime, timezone
from typing import Annotated, Generic, List, Literal, Optional, TypeVar

from pydantic import (
    AfterValidator,
    BaseModel,
    ConfigDict,
    EmailStr,
    Field,
    PlainSerializer,
    field_validator,
)


def _to_naive_utc(value: datetime) -> datetime:
    if value.tzinfo is not None:
        value = value.astimezone(timezone.utc).replace(tzinfo=None)
    return value


def _to_iso_z(value: datetime) -> str:
    return _to_naive_utc(value).isoformat() + "Z"


# Input: any ISO datetime -> naive UTC. Output: ISO 8601 with a trailing Z.
UTCDateTime = Annotated[datetime, AfterValidator(_to_naive_utc), PlainSerializer(_to_iso_z, return_type=str)]

Role = Literal["admin", "sales_executive"]
LeadStatus = Literal["open", "won", "lost", "converted"]
InteractionType = Literal["call", "email", "meeting", "note"]

T = TypeVar("T")


class ORM(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class Page(BaseModel, Generic[T]):
    items: List[T]
    total: int
    page: int
    page_size: int


def _blank_to_none(v):
    if isinstance(v, str) and not v.strip():
        return None
    return v


# ---------- Auth / users ----------
class LoginIn(BaseModel):
    email: str
    password: str


class UserOut(ORM):
    id: int
    name: str
    email: str
    role: Role
    is_active: bool
    created_at: Optional[UTCDateTime] = None


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class UserCreate(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    role: Role = "sales_executive"


class UserUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=120)
    email: Optional[EmailStr] = None
    password: Optional[str] = Field(default=None, min_length=8, max_length=128)
    role: Optional[Role] = None
    is_active: Optional[bool] = None


class OwnerUpdate(BaseModel):
    owner_id: int


# ---------- Customers ----------
class CustomerCreate(BaseModel):
    name: str = Field(min_length=1, max_length=160)
    company: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    notes: Optional[str] = None

    _blank = field_validator("company", "email", "phone", "address", "notes", mode="before")(_blank_to_none)


class CustomerUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=160)
    company: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    notes: Optional[str] = None

    _blank = field_validator("company", "email", "phone", "address", "notes", mode="before")(_blank_to_none)


class CustomerOut(BaseModel):
    id: int
    name: str
    company: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    notes: Optional[str] = None
    owner_id: int
    owner_name: Optional[str] = None
    created_at: UTCDateTime
    updated_at: UTCDateTime


# ---------- Leads ----------
class LeadCreate(BaseModel):
    name: str = Field(min_length=1, max_length=160)
    company: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    source: Optional[str] = None
    estimated_value: float = Field(default=0, ge=0)
    stage_id: Optional[int] = None
    customer_id: Optional[int] = None

    _blank = field_validator("company", "email", "phone", "source", mode="before")(_blank_to_none)


class LeadUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=160)
    company: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    source: Optional[str] = None
    estimated_value: Optional[float] = Field(default=None, ge=0)
    customer_id: Optional[int] = None

    _blank = field_validator("company", "email", "phone", "source", mode="before")(_blank_to_none)


class LeadOut(BaseModel):
    id: int
    name: str
    company: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    source: Optional[str] = None
    estimated_value: float
    status: LeadStatus
    stage_id: int
    stage_name: Optional[str] = None
    owner_id: int
    owner_name: Optional[str] = None
    customer_id: Optional[int] = None
    created_at: UTCDateTime
    updated_at: UTCDateTime


# ---------- Pipeline ----------
class StageOut(ORM):
    id: int
    name: str
    position: int
    is_won: bool
    is_lost: bool


class StageCreate(BaseModel):
    name: str = Field(min_length=1, max_length=80)
    is_won: bool = False
    is_lost: bool = False


class StageUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=80)
    position: Optional[int] = Field(default=None, ge=0)


class MoveIn(BaseModel):
    stage_id: int


class StageBrief(BaseModel):
    id: int
    name: str
    position: int


class BoardColumn(BaseModel):
    stage: StageBrief
    count: int
    total_value: float
    leads: List[LeadOut]


class HistoryOut(BaseModel):
    id: int
    from_stage_name: Optional[str] = None
    to_stage_name: str
    changed_by_name: str
    changed_at: UTCDateTime


# ---------- Reminders ----------
class ReminderCreate(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    note: Optional[str] = None
    due_at: UTCDateTime
    customer_id: Optional[int] = None
    lead_id: Optional[int] = None


class ReminderUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=1, max_length=200)
    note: Optional[str] = None
    due_at: Optional[UTCDateTime] = None


class ReminderOut(BaseModel):
    id: int
    title: str
    note: Optional[str] = None
    due_at: UTCDateTime
    status: Literal["pending", "completed"]
    completed_at: Optional[UTCDateTime] = None
    owner_id: int
    customer_id: Optional[int] = None
    lead_id: Optional[int] = None
    is_overdue: bool = False


class NotificationCount(BaseModel):
    count: int
    overdue: int
    due_today: int


# ---------- Interactions ----------
class InteractionCreate(BaseModel):
    type: InteractionType
    summary: str = Field(min_length=1)
    occurred_at: Optional[UTCDateTime] = None
    customer_id: Optional[int] = None
    lead_id: Optional[int] = None


class InteractionOut(BaseModel):
    id: int
    type: InteractionType
    summary: str
    occurred_at: UTCDateTime
    author_id: int
    author_name: Optional[str] = None
    customer_id: Optional[int] = None
    lead_id: Optional[int] = None


# ---------- Reports / dashboard ----------
class SummaryOut(BaseModel):
    leads_created: int = 0
    leads_won: int = 0
    leads_lost: int = 0
    conversion_rate: float = 0.0
    pipeline_value: float = 0.0
    won_revenue: float = 0.0
    interactions_logged: int = 0
    overdue_reminders: int = 0


class BreakdownRow(SummaryOut):
    executive_id: int
    executive_name: str


class PipelineStat(BaseModel):
    stage_name: str
    count: int
    total_value: float


class DashboardReminders(BaseModel):
    due_today: List[ReminderOut]
    overdue: List[ReminderOut]


class DashboardOut(BaseModel):
    pipeline: List[PipelineStat]
    reminders: DashboardReminders
    recent_interactions: List[InteractionOut]
    metrics: SummaryOut

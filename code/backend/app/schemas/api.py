from datetime import date, datetime
from decimal import Decimal
from typing import Annotated, Literal, Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field, PlainSerializer, field_validator


def _check_money(v: Decimal) -> Decimal:
    if v <= 0:
        raise ValueError("amount must be greater than 0")
    if v.as_tuple().exponent < -2:
        raise ValueError("amount can have at most 2 decimal places")
    if v >= Decimal("10000000000"):
        raise ValueError("amount is too large")
    return v


# Money is accepted as a number/string, validated to 2 decimals, and serialized as a JSON number.
Money = Annotated[Decimal, PlainSerializer(lambda v: float(v), return_type=float, when_used="json")]


class ORM(BaseModel):
    model_config = ConfigDict(from_attributes=True)


# ---- auth / users ----
class RegisterIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    full_name: str = Field(min_length=1, max_length=100)
    role: Literal["client", "freelancer"]

    @field_validator("full_name")
    @classmethod
    def _name(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError("full name is required")
        return v


class LoginIn(BaseModel):
    email: EmailStr
    password: str


class UserOut(ORM):
    id: int
    email: str
    full_name: str
    role: str
    is_active: bool
    created_at: datetime


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


# ---- projects ----
class RequirementOut(ORM):
    id: int
    text: str
    position: int


class ProjectBase(BaseModel):
    title: str = Field(min_length=3, max_length=150)
    description: str = Field(min_length=1)
    budget: Money
    deadline: Optional[date] = None
    requirements: list[str] = Field(default_factory=list)

    @field_validator("budget")
    @classmethod
    def _budget(cls, v: Decimal) -> Decimal:
        return _check_money(v)

    @field_validator("requirements")
    @classmethod
    def _reqs(cls, v: list[str]) -> list[str]:
        out = []
        for text in v:
            text = text.strip()
            if not text:
                continue
            if len(text) > 500:
                raise ValueError("each requirement must be at most 500 characters")
            out.append(text)
        return out


class ProjectCreate(ProjectBase):
    pass


class ProjectUpdate(ProjectBase):
    pass


class ProjectOut(ORM):
    id: int
    client_id: int
    client_name: Optional[str] = None
    title: str
    description: str
    budget: Money
    deadline: Optional[date] = None
    status: str
    requirements: list[RequirementOut] = []
    proposal_count: int = 0
    my_proposal_status: Optional[str] = None
    created_at: datetime


# ---- proposals ----
class ProposalCreate(BaseModel):
    cover_letter: str = Field(min_length=1, max_length=5000)
    bid_amount: Money
    estimated_days: int = Field(gt=0, le=3650)

    @field_validator("bid_amount")
    @classmethod
    def _bid(cls, v: Decimal) -> Decimal:
        return _check_money(v)

    @field_validator("cover_letter")
    @classmethod
    def _cover(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("cover letter is required")
        return v


class ProposalOut(ORM):
    id: int
    project_id: int
    project_title: Optional[str] = None
    freelancer_id: int
    freelancer_name: Optional[str] = None
    cover_letter: str
    bid_amount: Money
    estimated_days: int
    status: str
    contract_id: Optional[int] = None
    created_at: datetime


# ---- contracts ----
class ContractOut(ORM):
    id: int
    project_id: int
    project_title: Optional[str] = None
    proposal_id: int
    client_id: int
    client_name: Optional[str] = None
    freelancer_id: int
    freelancer_name: Optional[str] = None
    amount: Money
    status: str
    created_at: datetime


# ---- milestones ----
class MilestoneCreate(BaseModel):
    title: str = Field(min_length=1, max_length=150)
    description: Optional[str] = Field(default=None, max_length=2000)
    amount: Money
    due_date: Optional[date] = None

    @field_validator("amount")
    @classmethod
    def _amount(cls, v: Decimal) -> Decimal:
        return _check_money(v)


class MilestoneUpdate(MilestoneCreate):
    pass


class MilestoneOut(ORM):
    id: int
    contract_id: int
    title: str
    description: Optional[str] = None
    amount: Money
    due_date: Optional[date] = None
    status: str
    paid_total: Money = Decimal("0")


# ---- deliverables ----
class DeliverableCreate(BaseModel):
    title: str = Field(min_length=1, max_length=150)
    link: Optional[str] = Field(default=None, max_length=500)
    notes: Optional[str] = Field(default=None, max_length=5000)


class DeliverableReject(BaseModel):
    feedback: str = Field(min_length=1, max_length=2000)


class DeliverableOut(ORM):
    id: int
    milestone_id: int
    submitted_by: int
    title: str
    link: Optional[str] = None
    notes: Optional[str] = None
    status: str
    feedback: Optional[str] = None
    created_at: datetime


# ---- messages ----
class MessageCreate(BaseModel):
    body: str = Field(min_length=1, max_length=2000)


class MessageOut(ORM):
    id: int
    contract_id: int
    sender_id: int
    sender_name: Optional[str] = None
    sender_role: Optional[str] = None
    body: str
    created_at: datetime


# ---- payments ----
class PaymentCreate(BaseModel):
    amount: Money
    paid_on: Optional[date] = None
    method_note: Optional[str] = Field(default=None, max_length=200)
    status: Literal["pending", "paid", "failed"] = "paid"

    @field_validator("amount")
    @classmethod
    def _amount(cls, v: Decimal) -> Decimal:
        return _check_money(v)


class PaymentOut(ORM):
    id: int
    milestone_id: int
    milestone_title: Optional[str] = None
    contract_id: Optional[int] = None
    recorded_by: int
    amount: Money
    paid_on: date
    method_note: Optional[str] = None
    status: str


class PaymentSummary(BaseModel):
    contract_amount: Money
    total_paid: Money
    payments: list[PaymentOut]

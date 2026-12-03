from datetime import date as date_type
from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator

from app.categories import CATEGORIES


class RegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    email: EmailStr


class ExpenseIn(BaseModel):
    amount: Decimal
    date: str
    category: str
    description: str | None = None

    @field_validator("amount")
    @classmethod
    def _amount(cls, v: Decimal) -> Decimal:
        if v <= 0:
            raise ValueError("Amount must be greater than 0")
        if v.as_tuple().exponent < -2:
            raise ValueError("Amount can have at most 2 decimal places")
        return v

    @field_validator("date")
    @classmethod
    def _date(cls, v: str) -> str:
        try:
            date_type.fromisoformat(v)
        except ValueError:
            raise ValueError("Date must be a valid YYYY-MM-DD date")
        return v

    @field_validator("category")
    @classmethod
    def _category(cls, v: str) -> str:
        if v not in CATEGORIES:
            raise ValueError("Unknown category")
        return v

    @field_validator("description")
    @classmethod
    def _description(cls, v: str | None) -> str | None:
        if v is not None and len(v) > 200:
            raise ValueError("Description must be 200 characters or fewer")
        return v


class ExpenseOut(BaseModel):
    id: int
    amount: float
    date: str
    category: str
    description: str | None = None
class ExpenseCreate(BaseModel):
    date: date_type
    note: str | None = None
    def amount_positive(cls, v: Decimal) -> Decimal:
            raise ValueError("Amount must be greater than zero")
    def category_valid(cls, v: str) -> str:
            raise ValueError("Category must be one of: " + ", ".join(CATEGORIES))
    @field_validator("note")
    def note_clean(cls, v: str | None) -> str | None:
        if v is None:
            return None
        v = v.strip()
        if len(v) > 500:
            raise ValueError("Note must be at most 500 characters")
        return v or None
    model_config = ConfigDict(from_attributes=True)
    date: date_type
    note: str | None
    created_at: datetime

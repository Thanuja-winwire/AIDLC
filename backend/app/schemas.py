from datetime import date as date_type
from decimal import Decimal

from pydantic import BaseModel, field_validator

from app.categories import CATEGORIES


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

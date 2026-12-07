"""Pydantic models. US-1 adds BookIn here."""
from datetime import date

from pydantic import BaseModel, Field, field_validator


class BorrowIn(BaseModel):
    borrower_name: str = Field(max_length=100)
    due_date: date

    @field_validator("borrower_name")
    @classmethod
    def _name_not_blank(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("borrower_name must not be blank")
        return value

    @field_validator("due_date")
    @classmethod
    def _due_not_past(cls, value: date) -> date:
        if value < date.today():
            raise ValueError("due_date must not be before today")
        return value


class BookOut(BaseModel):
    id: int
    title: str
    author: str
    genre: str
    publication_date: str
    borrowed: bool
    availability: str
    borrower_name: str | None = None
    due_date: str | None = None

    @classmethod
    def from_row(cls, row: dict) -> "BookOut":
        data = dict(row)
        data["availability"] = "Borrowed" if data["borrowed"] else "Available"
        return cls(**data)

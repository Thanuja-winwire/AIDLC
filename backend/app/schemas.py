"""Pydantic schemas for the customers API."""
from pydantic import BaseModel, ConfigDict, field_validator


def _clean(v: str | None) -> str | None:
    if v is None:
        return None
    v = v.strip()
    return v or None


class CustomerBase(BaseModel):
    @field_validator("email", "phone", "address", check_fields=False)
    @classmethod
    def _strip_optional(cls, v):
        return _clean(v)

    @field_validator("email", check_fields=False)
    @classmethod
    def _check_email(cls, v):
        if v is not None and ("@" not in v or v.startswith("@") or v.endswith("@")):
            raise ValueError("Enter a valid email address")
        return v


class CustomerCreate(CustomerBase):
    name: str
    email: str | None = None
    phone: str | None = None
    address: str | None = None

    @field_validator("name")
    @classmethod
    def _name_required(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError("Name is required")
        return v


class CustomerUpdate(CustomerBase):
    name: str | None = None
    email: str | None = None
    phone: str | None = None
    address: str | None = None

    @field_validator("name")
    @classmethod
    def _name_not_blank(cls, v: str | None) -> str | None:
        if v is not None:
            v = v.strip()
            if not v:
                raise ValueError("Name cannot be blank")
        return v


class CustomerRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    email: str | None = None
    phone: str | None = None
    address: str | None = None
    created_at: str

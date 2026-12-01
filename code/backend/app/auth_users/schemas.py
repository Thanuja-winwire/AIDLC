import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator, model_validator

from app.core.models import Role, UserStatus


class RegisterIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    role: Role
    org_name: str | None = Field(default=None, max_length=255)
    contact_name: str | None = Field(default=None, max_length=255)
    phone: str | None = Field(default=None, max_length=50)
    address: str | None = Field(default=None, max_length=500)

    @field_validator("role")
    @classmethod
    def no_admin_signup(cls, v: Role) -> Role:
        if v == Role.ADMIN:
            raise ValueError("Admin accounts cannot self-register")
        return v

    @model_validator(mode="after")
    def org_fields(self):
        if self.role in (Role.DONOR, Role.NGO):
            if not (self.org_name and self.org_name.strip()):
                raise ValueError("Organisation name is required")
            if not (self.address and self.address.strip()):
                raise ValueError("Address is required")
        elif not (self.contact_name and self.contact_name.strip()):
            raise ValueError("Name is required")
        return self


class LoginIn(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    email: str
    role: Role
    status: UserStatus
    org_name: str | None
    contact_name: str | None
    phone: str | None
    address: str | None
    created_at: datetime


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut

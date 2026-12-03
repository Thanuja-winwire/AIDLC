import re

from pydantic import BaseModel, ConfigDict, field_validator, model_validator

_HHMM = re.compile(r"^([01]\d|2[0-3]):[0-5]\d$")


def _check_time(value: str) -> str:
    if not _HHMM.match(value):
        raise ValueError("Time must be in HH:MM (24-hour) format")
    return value


class SlotCreate(BaseModel):
    label: str
    start_time: str
    end_time: str

    @field_validator("label")
    @classmethod
    def _label(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError("Label is required")
        return v

    @field_validator("start_time", "end_time")
    @classmethod
    def _times(cls, v: str) -> str:
        return _check_time(v)

    @model_validator(mode="after")
    def _order(self):
        if self.end_time <= self.start_time:  # BR-C3
            raise ValueError("end_time must be after start_time")
        return self


class SlotUpdate(BaseModel):
    label: str | None = None
    start_time: str | None = None
    end_time: str | None = None
    is_active: bool | None = None

    @field_validator("start_time", "end_time")
    @classmethod
    def _times(cls, v: str | None) -> str | None:
        return None if v is None else _check_time(v)


class SlotOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    label: str
    start_time: str
    end_time: str
    is_active: bool

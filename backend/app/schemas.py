from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

Unit = Literal["kg", "item"]


class ServiceCreate(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    description: str = ""
    unit: Unit = "kg"
    # Optional at the schema level so a missing price returns the documented 400, not a 422.
    price: Decimal | None = None
    active: bool = True


class ServiceUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=120)
    description: str | None = None
    unit: Unit | None = None
    price: Decimal | None = None
    active: bool | None = None


class ServiceOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    description: str
    unit: str
    price: Decimal
    active: bool

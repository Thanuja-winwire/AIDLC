import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from app.core.db import Qty, UTCDatetime
from app.core.models import Category, ListingStatus


class ListingCreate(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    description: str | None = Field(default=None, max_length=2000)
    category: Category
    quantity_total: Qty = Field(gt=0)
    unit: str = Field(min_length=1, max_length=30)
    expiry_at: UTCDatetime
    pickup_address: str = Field(min_length=1, max_length=500)
    pickup_window_start: UTCDatetime
    pickup_window_end: UTCDatetime
    allergen_notes: str = Field(min_length=1, max_length=500)


class ListingUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=200)
    description: str | None = Field(default=None, max_length=2000)
    category: Category | None = None
    quantity_total: Qty | None = Field(default=None, gt=0)
    unit: str | None = Field(default=None, min_length=1, max_length=30)
    expiry_at: UTCDatetime | None = None
    pickup_address: str | None = Field(default=None, min_length=1, max_length=500)
    pickup_window_start: UTCDatetime | None = None
    pickup_window_end: UTCDatetime | None = None
    allergen_notes: str | None = Field(default=None, min_length=1, max_length=500)


class ListingOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    donor_id: uuid.UUID
    title: str
    description: str | None
    category: Category
    quantity_total: Qty
    quantity_reserved: Qty
    quantity_remaining: Qty
    unit: str
    expiry_at: datetime
    pickup_address: str
    pickup_window_start: datetime
    pickup_window_end: datetime
    allergen_notes: str
    status: ListingStatus
    created_at: datetime
    expiring_soon: bool = False
    donor_name: str | None = None

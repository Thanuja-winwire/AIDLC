import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from app.core.db import Qty, UTCDatetime
from app.core.models import Category, DeliveryStatus, Fulfilment, RequestStatus


class RequestCreate(BaseModel):
    listing_id: uuid.UUID
    quantity: Qty = Field(gt=0)
    fulfilment: Fulfilment
    dropoff_address: str | None = Field(default=None, max_length=500)


class ApproveIn(BaseModel):
    pickup_time: UTCDatetime


class DeclineIn(BaseModel):
    reason: str | None = Field(default=None, max_length=500)


class RequestOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    listing_id: uuid.UUID
    ngo_id: uuid.UUID
    quantity: Qty
    fulfilment: Fulfilment
    dropoff_address: str | None
    status: RequestStatus
    pickup_time: datetime | None
    decline_reason: str | None
    completed_at: datetime | None
    created_at: datetime
    listing_title: str | None = None
    listing_unit: str | None = None
    listing_category: Category | None = None
    pickup_address: str | None = None
    ngo_name: str | None = None
    donor_name: str | None = None
    delivery_status: DeliveryStatus | None = None
    volunteer_name: str | None = None

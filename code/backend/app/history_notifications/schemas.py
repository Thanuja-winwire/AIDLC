import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict

from app.core.db import Qty
from app.core.models import Category, RequestStatus


class HistoryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    request_id: uuid.UUID
    listing_title: str
    category: Category
    quantity: Qty
    unit: str
    final_status: RequestStatus
    occurred_at: datetime
    donor_name: str | None = None
    ngo_name: str | None = None
    volunteer_name: str | None = None


class NotificationOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    type: str
    message: str
    related_type: str | None
    related_id: uuid.UUID | None
    is_read: bool
    created_at: datetime


class NotificationList(BaseModel):
    unread_count: int
    items: list[NotificationOut]

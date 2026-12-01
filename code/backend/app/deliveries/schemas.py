import uuid
from datetime import datetime

from pydantic import BaseModel

from app.core.db import Qty
from app.core.models import Category, DeliveryStatus


class TaskOut(BaseModel):
    id: uuid.UUID
    request_id: uuid.UUID
    status: DeliveryStatus
    volunteer_id: uuid.UUID | None
    claimed_at: datetime | None
    picked_up_at: datetime | None
    delivered_at: datetime | None
    listing_title: str
    category: Category
    quantity: Qty
    unit: str
    allergen_notes: str
    pickup_address: str
    dropoff_address: str | None
    pickup_time: datetime | None
    expiry_at: datetime
    donor_name: str
    ngo_name: str

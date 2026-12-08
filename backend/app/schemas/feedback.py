from datetime import datetime

from pydantic import BaseModel, Field


class FeedbackCreate(BaseModel):
    rating: int = Field(ge=1, le=5, description="Rating from 1 to 5")
    comment: str | None = Field(default=None, max_length=2000)


class FeedbackOut(BaseModel):
    model_config = {"from_attributes": True}

    id: int
    order_id: int
    rating: int
    comment: str | None
    created_at: datetime

from datetime import datetime

from pydantic import BaseModel


class DashboardSummary(BaseModel):
    order_counts: dict[str, int]
    total_orders: int
    revenue: float
    average_rating: float | None
    feedback_count: int


class FeedbackItem(BaseModel):
    id: int
    order_id: int
    order_reference: str
    rating: int
    comment: str | None
    created_at: datetime | None

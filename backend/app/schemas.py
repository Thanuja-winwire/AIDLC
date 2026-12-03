from typing import Optional

from pydantic import BaseModel


class FeedbackOut(BaseModel):
    id: int
    order_id: int
    customer_name: str
    rating: int
    comment: Optional[str] = None
    created_at: str

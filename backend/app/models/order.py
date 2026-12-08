from datetime import datetime, timezone

from sqlalchemy import Column, DateTime, Float, ForeignKey, Integer, String

from app.core.database import Base

ORDER_STATUSES = [
    "Placed",
    "Picked Up",
    "In Process",
    "Ready",
    "Out for Delivery",
    "Delivered",
    "Cancelled",
]


class Order(Base):
    __tablename__ = "orders"

    id = Column(Integer, primary_key=True)
    customer_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    status = Column(String, nullable=False, default="Placed")
    pickup_date = Column(String)
    pickup_window = Column(String)
    delivery_date = Column(String)
    delivery_window = Column(String)
    total = Column(Float, nullable=False, default=0)
    notes = Column(String)
    created_by = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

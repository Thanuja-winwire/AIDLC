from datetime import datetime, timezone

from sqlalchemy import Column, DateTime, Float, ForeignKey, Integer, String

from app.core.database import Base


class Payment(Base):
    __tablename__ = "payments"

    id = Column(Integer, primary_key=True)
    order_id = Column(Integer, ForeignKey("orders.id"), nullable=False, index=True)
    amount = Column(Float, nullable=False)
    method = Column(String, nullable=False)  # cash | upi | card
    reference = Column(String)
    paid_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    recorded_by = Column(Integer, ForeignKey("users.id"))

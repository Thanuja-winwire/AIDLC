from datetime import datetime, timezone

from sqlalchemy import Boolean, Column, ForeignKey, Integer, Numeric, String
from sqlalchemy.orm import relationship

from .database import Base


def utc_now() -> str:
    return datetime.now(timezone.utc).isoformat()


class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, nullable=False)
    phone = Column(String)
    password_hash = Column(String, nullable=False)
    role = Column(String, nullable=False)  # admin|staff|delivery_partner|customer
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(String, default=utc_now)


class Customer(Base):
    __tablename__ = "customers"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=True)
    name = Column(String, nullable=False)
    email = Column(String)
    phone = Column(String)
    address = Column(String)
    created_at = Column(String, default=utc_now)


class Order(Base):
    __tablename__ = "orders"
    id = Column(Integer, primary_key=True)
    customer_id = Column(Integer, ForeignKey("customers.id"), nullable=False)
    status = Column(String, nullable=False, default="placed")
    total = Column(Numeric(10, 2), nullable=False, default=0)
    payment_state = Column(String, nullable=False, default="unpaid")
    pickup_date = Column(String)
    pickup_slot_id = Column(Integer)
    delivery_date = Column(String)
    delivery_slot_id = Column(Integer)
    created_by = Column(Integer, ForeignKey("users.id"))
    created_at = Column(String, default=utc_now)

    customer = relationship("Customer")
    history = relationship(
        "OrderStatusHistory", back_populates="order", order_by="OrderStatusHistory.id"
    )


class OrderStatusHistory(Base):
    __tablename__ = "order_status_history"
    id = Column(Integer, primary_key=True)
    order_id = Column(Integer, ForeignKey("orders.id"), nullable=False)
    status = Column(String, nullable=False)
    changed_by = Column(Integer, ForeignKey("users.id"))
    note = Column(String)
    changed_at = Column(String, default=utc_now)

    order = relationship("Order", back_populates="history")
    user = relationship("User")

from datetime import datetime, timezone

from sqlalchemy import Boolean, Column, ForeignKey, Integer, Numeric, String
from sqlalchemy.orm import relationship

from .database import Base


def utcnow() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, nullable=False)
    phone = Column(String)
    password_hash = Column(String, nullable=False)
    role = Column(String, nullable=False)  # admin|staff|delivery_partner|customer
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(String, default=utcnow)


class Customer(Base):
    __tablename__ = "customers"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=True)
    name = Column(String, nullable=False)
    email = Column(String)
    phone = Column(String)
    address = Column(String)
    created_at = Column(String, default=utcnow)


class Order(Base):
    __tablename__ = "orders"
    id = Column(Integer, primary_key=True)
    customer_id = Column(Integer, ForeignKey("customers.id"), nullable=False)
    status = Column(String, default="placed", nullable=False)
    total = Column(Numeric(10, 2), default=0, nullable=False)
    payment_state = Column(String, default="unpaid", nullable=False)
    pickup_date = Column(String)
    pickup_slot_id = Column(Integer)
    delivery_date = Column(String)
    delivery_slot_id = Column(Integer)
    created_by = Column(Integer, ForeignKey("users.id"))
    created_at = Column(String, default=utcnow)
    customer = relationship("Customer")


class Feedback(Base):
    __tablename__ = "feedback"
    id = Column(Integer, primary_key=True)
    order_id = Column(Integer, ForeignKey("orders.id"), unique=True, nullable=False)
    customer_id = Column(Integer, ForeignKey("customers.id"), nullable=False)
    rating = Column(Integer, nullable=False)
    comment = Column(String)
    created_at = Column(String, default=utcnow)
    order = relationship("Order")
    customer = relationship("Customer")

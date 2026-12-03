from datetime import datetime, timezone

from sqlalchemy import (
    Boolean,
    Column,
    ForeignKey,
    Integer,
    Numeric,
    String,
    Text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base

ROLES = ("admin", "staff", "delivery_partner", "customer")


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


utcnow = utc_now_iso
now_iso = utc_now_iso


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String, nullable=False)
    email: Mapped[str] = mapped_column(String, unique=True, nullable=False, index=True)
    phone: Mapped[str] = mapped_column(String, nullable=False, default="")
    password_hash: Mapped[str] = mapped_column(String, nullable=False)
    role: Mapped[str] = mapped_column(String, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    created_at: Mapped[str] = mapped_column(String, nullable=False, default=utc_now_iso)


class Customer(Base):
    __tablename__ = "customers"

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=True)
    name = Column(Text, nullable=False)
    email = Column(Text)
    phone = Column(Text)
    address = Column(Text)
    created_at = Column(Text, default=now_iso)


class Service(Base):
    __tablename__ = "services"
    id = Column(Integer, primary_key=True)
    name = Column(Text, nullable=False)
    unit = Column(String, nullable=False)  # kg|item
    price = Column(Numeric(10, 2), nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)


class TimeSlot(Base):
    __tablename__ = "time_slots"
    id = Column(Integer, primary_key=True)
    label = Column(Text, nullable=False)
    start_time = Column(String, nullable=False)
    end_time = Column(String, nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)


class Order(Base):
    __tablename__ = "orders"
    id = Column(Integer, primary_key=True)
    customer_id = Column(Integer, ForeignKey("customers.id"), nullable=False)
    status = Column(String, default="placed", nullable=False)
    total = Column(Numeric(10, 2), default=0, nullable=False)
    payment_state = Column(String, default="unpaid", nullable=False)  # unpaid|partial|paid
    pickup_date = Column(String)
    pickup_slot_id = Column(Integer, ForeignKey("time_slots.id"))
    delivery_date = Column(String)
    delivery_slot_id = Column(Integer, ForeignKey("time_slots.id"))
    created_by = Column(Integer, ForeignKey("users.id"))
    created_at = Column(Text, default=now_iso)
    customer = relationship("Customer")
    tasks = relationship("DeliveryTask", back_populates="order")


class OrderItem(Base):
    __tablename__ = "order_items"
    id = Column(Integer, primary_key=True)
    order_id = Column(Integer, ForeignKey("orders.id"), nullable=False)
    service_id = Column(Integer, ForeignKey("services.id"), nullable=False)
    service_name = Column(Text, nullable=False)
    unit_price = Column(Numeric(10, 2), nullable=False)
    quantity = Column(Numeric(10, 2), nullable=False)
    line_total = Column(Numeric(10, 2), nullable=False)


class OrderStatusHistory(Base):
    __tablename__ = "order_status_history"
    id = Column(Integer, primary_key=True)
    order_id = Column(Integer, ForeignKey("orders.id"), nullable=False)
    status = Column(String, nullable=False)
    changed_by = Column(Integer, ForeignKey("users.id"))
    note = Column(Text)
    changed_at = Column(Text, default=now_iso)


class DeliveryTask(Base):
    __tablename__ = "delivery_tasks"
    id = Column(Integer, primary_key=True)
    order_id = Column(Integer, ForeignKey("orders.id"), nullable=False)
    task_type = Column(String, nullable=False)  # pickup|delivery
    partner_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    status = Column(String, default="pending", nullable=False)  # pending|assigned|done
    updated_at = Column(Text, default=now_iso)
    order = relationship("Order", back_populates="tasks")
    partner = relationship("User")


class Payment(Base):
    __tablename__ = "payments"
    id = Column(Integer, primary_key=True)
    order_id = Column(Integer, ForeignKey("orders.id"), nullable=False)
    amount = Column(Numeric(10, 2), nullable=False)
    method = Column(String, nullable=False)  # cash|card|upi
    paid_at = Column(Text, default=now_iso)
    reference = Column(Text)
    recorded_by = Column(Integer, ForeignKey("users.id"))


class Feedback(Base):
    __tablename__ = "feedback"
    id = Column(Integer, primary_key=True)
    order_id = Column(Integer, ForeignKey("orders.id"), unique=True, nullable=False)
    customer_id = Column(Integer, ForeignKey("customers.id"), nullable=False)
    rating = Column(Integer, nullable=False)
    comment = Column(Text)
    created_at = Column(Text, default=now_iso)
    order = relationship("Order")
    customer = relationship("Customer")

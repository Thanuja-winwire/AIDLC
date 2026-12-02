"""SQLAlchemy models. All datetimes are naive UTC."""
import enum
from datetime import datetime, timezone
from decimal import Decimal
from typing import Optional

from sqlalchemy import (
    Boolean, DateTime, Enum as SAEnum, ForeignKey, Integer, Numeric, String,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


def utcnow() -> datetime:
    return datetime.now(timezone.utc).replace(tzinfo=None)


class Role(str, enum.Enum):
    admin = "admin"
    attendant = "attendant"
    customer = "customer"


class VehicleType(str, enum.Enum):
    car = "car"
    motorcycle = "motorcycle"
    truck = "truck"


class SlotStatus(str, enum.Enum):
    available = "available"
    occupied = "occupied"
    reserved = "reserved"  # derived only, never persisted
    out_of_service = "out_of_service"


class ReservationStatus(str, enum.Enum):
    active = "active"
    cancelled = "cancelled"
    completed = "completed"
    expired = "expired"


class PaymentStatus(str, enum.Enum):
    unpaid = "unpaid"
    paid = "paid"


class PaymentMethod(str, enum.Enum):
    cash = "cash"
    card = "card"


class ViolationType(str, enum.Enum):
    overstay = "overstay"
    wrong_slot = "wrong_slot"
    no_reservation = "no_reservation"
    other = "other"


class ViolationStatus(str, enum.Enum):
    open = "open"
    paid = "paid"
    waived = "waived"


def _enum(e):
    return SAEnum(e, native_enum=False, length=20, validate_strings=True)


class User(Base):
    __tablename__ = "users"
    id: Mapped[int] = mapped_column(primary_key=True)
    username: Mapped[str] = mapped_column(String(50), unique=True, index=True)
    password_hash: Mapped[str] = mapped_column(String(255))
    full_name: Mapped[str] = mapped_column(String(100))
    role: Mapped[Role] = mapped_column(_enum(Role))
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow)


class ParkingArea(Base):
    __tablename__ = "parking_areas"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(100), unique=True)
    location: Mapped[str] = mapped_column(String(200), default="")
    capacity: Mapped[int] = mapped_column(Integer)
    slots: Mapped[list["Slot"]] = relationship(back_populates="area")


class Slot(Base):
    __tablename__ = "slots"
    __table_args__ = (UniqueConstraint("area_id", "number", name="uq_slot_area_number"),)
    id: Mapped[int] = mapped_column(primary_key=True)
    area_id: Mapped[int] = mapped_column(ForeignKey("parking_areas.id"), index=True)
    number: Mapped[str] = mapped_column(String(20))
    vehicle_type: Mapped[VehicleType] = mapped_column(_enum(VehicleType))
    # persisted: available, occupied, out_of_service
    status: Mapped[SlotStatus] = mapped_column(_enum(SlotStatus), default=SlotStatus.available)
    area: Mapped[ParkingArea] = relationship(back_populates="slots")


class Vehicle(Base):
    __tablename__ = "vehicles"
    id: Mapped[int] = mapped_column(primary_key=True)
    plate_number: Mapped[str] = mapped_column(String(20), unique=True, index=True)
    vehicle_type: Mapped[VehicleType] = mapped_column(_enum(VehicleType))
    owner_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    owner: Mapped[User] = relationship()


class Reservation(Base):
    __tablename__ = "reservations"
    id: Mapped[int] = mapped_column(primary_key=True)
    slot_id: Mapped[int] = mapped_column(ForeignKey("slots.id"), index=True)
    vehicle_id: Mapped[int] = mapped_column(ForeignKey("vehicles.id"), index=True)
    customer_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    start_time: Mapped[datetime] = mapped_column(DateTime)
    end_time: Mapped[datetime] = mapped_column(DateTime)
    status: Mapped[ReservationStatus] = mapped_column(
        _enum(ReservationStatus), default=ReservationStatus.active
    )
    created_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow)
    slot: Mapped[Slot] = relationship()
    vehicle: Mapped[Vehicle] = relationship()


class ParkingSession(Base):
    __tablename__ = "parking_sessions"
    id: Mapped[int] = mapped_column(primary_key=True)
    vehicle_id: Mapped[int] = mapped_column(ForeignKey("vehicles.id"), index=True)
    slot_id: Mapped[int] = mapped_column(ForeignKey("slots.id"), index=True)
    reservation_id: Mapped[Optional[int]] = mapped_column(
        ForeignKey("reservations.id"), nullable=True
    )
    entry_time: Mapped[datetime] = mapped_column(DateTime)
    exit_time: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    fee_amount: Mapped[Optional[Decimal]] = mapped_column(Numeric(10, 2), nullable=True)
    payment_status: Mapped[PaymentStatus] = mapped_column(
        _enum(PaymentStatus), default=PaymentStatus.unpaid
    )
    recorded_by: Mapped[int] = mapped_column(ForeignKey("users.id"))
    vehicle: Mapped[Vehicle] = relationship()
    slot: Mapped[Slot] = relationship()


class Rate(Base):
    __tablename__ = "rates"
    id: Mapped[int] = mapped_column(primary_key=True)
    vehicle_type: Mapped[VehicleType] = mapped_column(_enum(VehicleType), unique=True)
    hourly_rate: Mapped[Decimal] = mapped_column(Numeric(10, 2))


class Violation(Base):
    __tablename__ = "violations"
    id: Mapped[int] = mapped_column(primary_key=True)
    vehicle_id: Mapped[int] = mapped_column(ForeignKey("vehicles.id"), index=True)
    type: Mapped[ViolationType] = mapped_column(_enum(ViolationType))
    notes: Mapped[str] = mapped_column(String(500), default="")
    fine_amount: Mapped[Decimal] = mapped_column(Numeric(10, 2))
    status: Mapped[ViolationStatus] = mapped_column(
        _enum(ViolationStatus), default=ViolationStatus.open
    )
    logged_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow)
    logged_by: Mapped[int] = mapped_column(ForeignKey("users.id"))
    vehicle: Mapped[Vehicle] = relationship()


class Payment(Base):
    __tablename__ = "payments"
    id: Mapped[int] = mapped_column(primary_key=True)
    session_id: Mapped[Optional[int]] = mapped_column(
        ForeignKey("parking_sessions.id"), nullable=True, unique=True
    )
    violation_id: Mapped[Optional[int]] = mapped_column(
        ForeignKey("violations.id"), nullable=True, unique=True
    )
    amount: Mapped[Decimal] = mapped_column(Numeric(10, 2))
    method: Mapped[PaymentMethod] = mapped_column(_enum(PaymentMethod))
    paid_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow)
    recorded_by: Mapped[int] = mapped_column(ForeignKey("users.id"))

from datetime import datetime, timezone
from decimal import Decimal
from typing import Optional

from sqlalchemy import (Boolean, DateTime, ForeignKey, Index, Integer, Numeric, String, Text,
                        UniqueConstraint, text)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .database import Base


def utcnow() -> datetime:
    """Naive UTC timestamp (all datetimes are stored as UTC)."""
    return datetime.now(timezone.utc).replace(tzinfo=None)


class Role:
    ADMIN = "ADMIN"
    ATTENDANT = "ATTENDANT"
    CUSTOMER = "CUSTOMER"
    ALL = (ADMIN, ATTENDANT, CUSTOMER)


VEHICLE_TYPES = ("CAR", "MOTORCYCLE", "TRUCK")


class SlotStatus:
    AVAILABLE = "AVAILABLE"
    OCCUPIED = "OCCUPIED"
    RESERVED = "RESERVED"  # derived at read time, never stored
    OUT_OF_SERVICE = "OUT_OF_SERVICE"


class ReservationStatus:
    ACTIVE = "ACTIVE"
    CANCELLED = "CANCELLED"
    EXPIRED = "EXPIRED"
    FULFILLED = "FULFILLED"


class RecordStatus:
    ACTIVE = "ACTIVE"
    COMPLETED = "COMPLETED"


class ViolationStatus:
    OPEN = "OPEN"
    PAID = "PAID"
    WAIVED = "WAIVED"


class Stamped:
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow, onupdate=utcnow)


class User(Stamped, Base):
    __tablename__ = "users"
    email: Mapped[str] = mapped_column(String(254), unique=True, index=True)
    password_hash: Mapped[str] = mapped_column(String(128))
    full_name: Mapped[str] = mapped_column(String(120))
    role: Mapped[str] = mapped_column(String(20))
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    failed_login_count: Mapped[int] = mapped_column(Integer, default=0)
    locked_until: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)


class ParkingArea(Stamped, Base):
    __tablename__ = "parking_areas"
    name: Mapped[str] = mapped_column(String(100), unique=True)
    location: Mapped[str] = mapped_column(String(200), default="")
    capacity: Mapped[int] = mapped_column(Integer)
    types_csv: Mapped[str] = mapped_column("supported_vehicle_types", String(60))
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    slots: Mapped[list["Slot"]] = relationship(back_populates="area")

    @property
    def supported_vehicle_types(self) -> list[str]:
        return [t for t in self.types_csv.split(",") if t]


class Slot(Stamped, Base):
    __tablename__ = "slots"
    __table_args__ = (UniqueConstraint("area_id", "number", name="uq_slot_area_number"),)
    area_id: Mapped[int] = mapped_column(ForeignKey("parking_areas.id"), index=True)
    number: Mapped[str] = mapped_column(String(20))
    vehicle_type: Mapped[str] = mapped_column(String(20))
    status: Mapped[str] = mapped_column(String(20), default=SlotStatus.AVAILABLE)
    area: Mapped[ParkingArea] = relationship(back_populates="slots")


class Vehicle(Stamped, Base):
    __tablename__ = "vehicles"
    plate: Mapped[str] = mapped_column(String(20), unique=True, index=True)
    vehicle_type: Mapped[str] = mapped_column(String(20))
    make: Mapped[str] = mapped_column(String(60), default="")
    model: Mapped[str] = mapped_column(String(60), default="")
    owner_id: Mapped[Optional[int]] = mapped_column(ForeignKey("users.id"), nullable=True, index=True)
    is_walk_in: Mapped[bool] = mapped_column(Boolean, default=False)


class Reservation(Stamped, Base):
    __tablename__ = "reservations"
    customer_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    vehicle_id: Mapped[int] = mapped_column(ForeignKey("vehicles.id"), index=True)
    slot_id: Mapped[int] = mapped_column(ForeignKey("slots.id"), index=True)
    start_time: Mapped[datetime] = mapped_column(DateTime)
    end_time: Mapped[datetime] = mapped_column(DateTime)
    status: Mapped[str] = mapped_column(String(20), default=ReservationStatus.ACTIVE)
    vehicle: Mapped[Vehicle] = relationship()
    slot: Mapped[Slot] = relationship()


class ParkingRecord(Stamped, Base):
    __tablename__ = "parking_records"
    __table_args__ = (
        Index("uq_active_record_vehicle", "vehicle_id", unique=True,
              sqlite_where=text("status = 'ACTIVE'"), postgresql_where=text("status = 'ACTIVE'")),
        Index("uq_active_record_slot", "slot_id", unique=True,
              sqlite_where=text("status = 'ACTIVE'"), postgresql_where=text("status = 'ACTIVE'")),
    )
    vehicle_id: Mapped[int] = mapped_column(ForeignKey("vehicles.id"), index=True)
    slot_id: Mapped[int] = mapped_column(ForeignKey("slots.id"), index=True)
    reservation_id: Mapped[Optional[int]] = mapped_column(ForeignKey("reservations.id"), nullable=True)
    entry_time: Mapped[datetime] = mapped_column(DateTime)
    exit_time: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    entry_attendant_id: Mapped[int] = mapped_column(ForeignKey("users.id"))
    exit_attendant_id: Mapped[Optional[int]] = mapped_column(ForeignKey("users.id"), nullable=True)
    fee_amount: Mapped[Optional[Decimal]] = mapped_column(Numeric(10, 2), nullable=True)
    amount_paid: Mapped[Decimal] = mapped_column(Numeric(10, 2), default=Decimal("0.00"))
    status: Mapped[str] = mapped_column(String(20), default=RecordStatus.ACTIVE)
    vehicle: Mapped[Vehicle] = relationship()
    slot: Mapped[Slot] = relationship()
    payments: Mapped[list["Payment"]] = relationship(back_populates="record", order_by="Payment.id")

    @property
    def balance(self) -> Optional[Decimal]:
        if self.fee_amount is None:
            return None
        return Decimal(self.fee_amount) - Decimal(self.amount_paid or 0)


class Tariff(Stamped, Base):
    __tablename__ = "tariffs"
    vehicle_type: Mapped[str] = mapped_column(String(20), index=True)
    first_hour_rate: Mapped[Decimal] = mapped_column(Numeric(10, 2))
    additional_hour_rate: Mapped[Decimal] = mapped_column(Numeric(10, 2))
    daily_max: Mapped[Decimal] = mapped_column(Numeric(10, 2))
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    effective_from: Mapped[datetime] = mapped_column(DateTime, default=utcnow)


class Payment(Stamped, Base):
    __tablename__ = "payments"
    parking_record_id: Mapped[int] = mapped_column(ForeignKey("parking_records.id"), index=True)
    amount: Mapped[Decimal] = mapped_column(Numeric(10, 2))
    method: Mapped[str] = mapped_column(String(10))
    reference: Mapped[str] = mapped_column(String(100), default="")
    recorded_by: Mapped[int] = mapped_column(ForeignKey("users.id"))
    paid_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow)
    record: Mapped[ParkingRecord] = relationship(back_populates="payments")


class Violation(Stamped, Base):
    __tablename__ = "violations"
    vehicle_id: Mapped[int] = mapped_column(ForeignKey("vehicles.id"), index=True)
    parking_record_id: Mapped[Optional[int]] = mapped_column(ForeignKey("parking_records.id"), nullable=True)
    violation_type: Mapped[str] = mapped_column(String(20))
    notes: Mapped[str] = mapped_column(Text, default="")
    fine_amount: Mapped[Decimal] = mapped_column(Numeric(10, 2))
    status: Mapped[str] = mapped_column(String(10), default=ViolationStatus.OPEN)
    issued_by: Mapped[int] = mapped_column(ForeignKey("users.id"))
    resolved_by: Mapped[Optional[int]] = mapped_column(ForeignKey("users.id"), nullable=True)
    resolved_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    vehicle: Mapped[Vehicle] = relationship()


class AuditLog(Stamped, Base):
    __tablename__ = "audit_logs"
    actor_id: Mapped[Optional[int]] = mapped_column(ForeignKey("users.id"), nullable=True, index=True)
    action: Mapped[str] = mapped_column(String(40), index=True)
    entity_type: Mapped[str] = mapped_column(String(40))
    entity_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    details: Mapped[str] = mapped_column(Text, default="{}")
    timestamp: Mapped[datetime] = mapped_column(DateTime, default=utcnow, index=True)

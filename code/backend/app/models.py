import enum
from datetime import datetime, timezone
from decimal import Decimal

from sqlalchemy import (
    Boolean,
    DateTime,
    Enum as SAEnum,
    ForeignKey,
    Index,
    Integer,
    Numeric,
    String,
    Text,
    UniqueConstraint,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .database import Base


def utcnow() -> datetime:
    """Naive UTC timestamp. All stored datetimes are UTC."""
    return datetime.now(timezone.utc).replace(tzinfo=None)


def _enum(e):
    return SAEnum(e, native_enum=False, length=20, validate_strings=True)


def _active_clause():
    return text("status = 'ACTIVE'")


class Role(str, enum.Enum):
    ADMIN = "ADMIN"
    ATTENDANT = "ATTENDANT"
    CUSTOMER = "CUSTOMER"


class VehicleType(str, enum.Enum):
    CAR = "CAR"
    MOTORCYCLE = "MOTORCYCLE"
    TRUCK = "TRUCK"


class SlotStatus(str, enum.Enum):
    AVAILABLE = "AVAILABLE"
    OCCUPIED = "OCCUPIED"
    RESERVED = "RESERVED"
    OUT_OF_SERVICE = "OUT_OF_SERVICE"


class ReservationStatus(str, enum.Enum):
    ACTIVE = "ACTIVE"
    CANCELLED = "CANCELLED"
    EXPIRED = "EXPIRED"
    FULFILLED = "FULFILLED"


class RecordStatus(str, enum.Enum):
    ACTIVE = "ACTIVE"
    COMPLETED = "COMPLETED"


class PaymentMethod(str, enum.Enum):
    CASH = "CASH"
    CARD = "CARD"
    OTHER = "OTHER"


class ViolationType(str, enum.Enum):
    OVERSTAY = "OVERSTAY"
    WRONG_SLOT = "WRONG_SLOT"
    NO_RESERVATION = "NO_RESERVATION"
    OTHER = "OTHER"


class ViolationStatus(str, enum.Enum):
    OPEN = "OPEN"
    PAID = "PAID"
    WAIVED = "WAIVED"


class TimestampMixin:
    created_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow, onupdate=utcnow)


class User(Base, TimestampMixin):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True)
    email: Mapped[str] = mapped_column(String(254), unique=True, index=True)
    password_hash: Mapped[str] = mapped_column(String(128))
    full_name: Mapped[str] = mapped_column(String(120))
    role: Mapped[Role] = mapped_column(_enum(Role), default=Role.CUSTOMER)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    failed_login_count: Mapped[int] = mapped_column(Integer, default=0)
    locked_until: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)


class ParkingArea(Base, TimestampMixin):
    __tablename__ = "parking_areas"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(100), unique=True)
    location: Mapped[str] = mapped_column(String(200), default="")
    capacity: Mapped[int] = mapped_column(Integer)
    vehicle_types_csv: Mapped[str] = mapped_column(String(80), default="CAR,MOTORCYCLE,TRUCK")
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)

    slots: Mapped[list["Slot"]] = relationship(back_populates="area")

    @property
    def supported_vehicle_types(self) -> list[str]:
        return [v for v in self.vehicle_types_csv.split(",") if v]

    @supported_vehicle_types.setter
    def supported_vehicle_types(self, values) -> None:
        self.vehicle_types_csv = ",".join(sorted({getattr(v, "value", v) for v in values}))


class Slot(Base, TimestampMixin):
    __tablename__ = "slots"
    __table_args__ = (UniqueConstraint("area_id", "number", name="uq_slot_area_number"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    area_id: Mapped[int] = mapped_column(ForeignKey("parking_areas.id"), index=True)
    number: Mapped[str] = mapped_column(String(20))
    vehicle_type: Mapped[VehicleType] = mapped_column(_enum(VehicleType), default=VehicleType.CAR)
    status: Mapped[SlotStatus] = mapped_column(_enum(SlotStatus), default=SlotStatus.AVAILABLE)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)

    area: Mapped[ParkingArea] = relationship(back_populates="slots")


class Vehicle(Base, TimestampMixin):
    __tablename__ = "vehicles"

    id: Mapped[int] = mapped_column(primary_key=True)
    plate: Mapped[str] = mapped_column(String(20), unique=True, index=True)
    vehicle_type: Mapped[VehicleType] = mapped_column(_enum(VehicleType))
    make: Mapped[str] = mapped_column(String(60), default="")
    model: Mapped[str] = mapped_column(String(60), default="")
    owner_id: Mapped[int | None] = mapped_column(ForeignKey("users.id"), nullable=True, index=True)
    is_walk_in: Mapped[bool] = mapped_column(Boolean, default=False)

    owner: Mapped[User | None] = relationship(foreign_keys=[owner_id])


class Reservation(Base, TimestampMixin):
    __tablename__ = "reservations"

    id: Mapped[int] = mapped_column(primary_key=True)
    customer_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    vehicle_id: Mapped[int] = mapped_column(ForeignKey("vehicles.id"), index=True)
    slot_id: Mapped[int] = mapped_column(ForeignKey("slots.id"), index=True)
    start_time: Mapped[datetime] = mapped_column(DateTime)
    end_time: Mapped[datetime] = mapped_column(DateTime)
    status: Mapped[ReservationStatus] = mapped_column(
        _enum(ReservationStatus), default=ReservationStatus.ACTIVE
    )

    vehicle: Mapped[Vehicle] = relationship()
    slot: Mapped[Slot] = relationship()


class ParkingRecord(Base, TimestampMixin):
    __tablename__ = "parking_records"
    __table_args__ = (
        # BR-17: at most one ACTIVE record per vehicle and per slot.
        Index(
            "uq_active_record_vehicle", "vehicle_id", unique=True,
            sqlite_where=_active_clause(), postgresql_where=_active_clause(),
        ),
        Index(
            "uq_active_record_slot", "slot_id", unique=True,
            sqlite_where=_active_clause(), postgresql_where=_active_clause(),
        ),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    vehicle_id: Mapped[int] = mapped_column(ForeignKey("vehicles.id"), index=True)
    slot_id: Mapped[int] = mapped_column(ForeignKey("slots.id"), index=True)
    reservation_id: Mapped[int | None] = mapped_column(ForeignKey("reservations.id"), nullable=True)
    entry_time: Mapped[datetime] = mapped_column(DateTime, default=utcnow)
    exit_time: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    entry_attendant_id: Mapped[int] = mapped_column(ForeignKey("users.id"))
    exit_attendant_id: Mapped[int | None] = mapped_column(ForeignKey("users.id"), nullable=True)
    fee_amount: Mapped[Decimal | None] = mapped_column(Numeric(10, 2), nullable=True)
    amount_paid: Mapped[Decimal] = mapped_column(Numeric(10, 2), default=Decimal("0.00"))
    status: Mapped[RecordStatus] = mapped_column(_enum(RecordStatus), default=RecordStatus.ACTIVE)

    vehicle: Mapped[Vehicle] = relationship()
    slot: Mapped[Slot] = relationship()
    payments: Mapped[list["Payment"]] = relationship(back_populates="record")

    @property
    def balance(self) -> Decimal:
        if self.fee_amount is None:
            return Decimal("0.00")
        return Decimal(self.fee_amount) - Decimal(self.amount_paid or 0)

    @property
    def plate(self) -> str:
        return self.vehicle.plate

    @property
    def slot_number(self) -> str:
        return self.slot.number


class Tariff(Base, TimestampMixin):
    __tablename__ = "tariffs"

    id: Mapped[int] = mapped_column(primary_key=True)
    vehicle_type: Mapped[VehicleType] = mapped_column(_enum(VehicleType), index=True)
    first_hour_rate: Mapped[Decimal] = mapped_column(Numeric(10, 2))
    additional_hour_rate: Mapped[Decimal] = mapped_column(Numeric(10, 2))
    daily_max: Mapped[Decimal] = mapped_column(Numeric(10, 2))
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    effective_from: Mapped[datetime] = mapped_column(DateTime, default=utcnow)


class Payment(Base, TimestampMixin):
    __tablename__ = "payments"

    id: Mapped[int] = mapped_column(primary_key=True)
    parking_record_id: Mapped[int] = mapped_column(ForeignKey("parking_records.id"), index=True)
    amount: Mapped[Decimal] = mapped_column(Numeric(10, 2))
    method: Mapped[PaymentMethod] = mapped_column(_enum(PaymentMethod))
    reference: Mapped[str] = mapped_column(String(80), default="")
    recorded_by: Mapped[int] = mapped_column(ForeignKey("users.id"))
    paid_at: Mapped[datetime] = mapped_column(DateTime, default=utcnow)

    record: Mapped[ParkingRecord] = relationship(back_populates="payments")


class Violation(Base, TimestampMixin):
    __tablename__ = "violations"

    id: Mapped[int] = mapped_column(primary_key=True)
    vehicle_id: Mapped[int] = mapped_column(ForeignKey("vehicles.id"), index=True)
    parking_record_id: Mapped[int | None] = mapped_column(
        ForeignKey("parking_records.id"), nullable=True
    )
    violation_type: Mapped[ViolationType] = mapped_column(_enum(ViolationType))
    notes: Mapped[str] = mapped_column(Text, default="")
    fine_amount: Mapped[Decimal] = mapped_column(Numeric(10, 2), default=Decimal("0.00"))
    status: Mapped[ViolationStatus] = mapped_column(
        _enum(ViolationStatus), default=ViolationStatus.OPEN
    )
    issued_by: Mapped[int] = mapped_column(ForeignKey("users.id"))
    resolved_by: Mapped[int | None] = mapped_column(ForeignKey("users.id"), nullable=True)
    resolved_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)

    vehicle: Mapped[Vehicle] = relationship()

    @property
    def plate(self) -> str:
        return self.vehicle.plate


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id: Mapped[int] = mapped_column(primary_key=True)
    actor_id: Mapped[int | None] = mapped_column(ForeignKey("users.id"), nullable=True, index=True)
    action: Mapped[str] = mapped_column(String(40), index=True)
    entity_type: Mapped[str] = mapped_column(String(40))
    entity_id: Mapped[int | None] = mapped_column(Integer, nullable=True)
    details: Mapped[str] = mapped_column(Text, default="{}")
    timestamp: Mapped[datetime] = mapped_column(DateTime, default=utcnow, index=True)

import enum
import uuid
from datetime import datetime
from decimal import Decimal

from sqlalchemy import Boolean, Enum as SAEnum, ForeignKey, Index, Numeric, String, Text, Uuid, text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.db import Base, UTCDateTime, utcnow


class Role(str, enum.Enum):
    DONOR = "DONOR"
    NGO = "NGO"
    VOLUNTEER = "VOLUNTEER"
    ADMIN = "ADMIN"


class UserStatus(str, enum.Enum):
    PENDING = "PENDING"
    ACTIVE = "ACTIVE"
    REJECTED = "REJECTED"
    DEACTIVATED = "DEACTIVATED"


class Category(str, enum.Enum):
    PREPARED = "PREPARED"
    PRODUCE = "PRODUCE"
    BAKERY = "BAKERY"
    DAIRY = "DAIRY"
    PACKAGED = "PACKAGED"
    OTHER = "OTHER"


class ListingStatus(str, enum.Enum):
    AVAILABLE = "AVAILABLE"
    FULLY_RESERVED = "FULLY_RESERVED"
    EXPIRED = "EXPIRED"
    WITHDRAWN = "WITHDRAWN"


class Fulfilment(str, enum.Enum):
    SELF_PICKUP = "SELF_PICKUP"
    VOLUNTEER_DELIVERY = "VOLUNTEER_DELIVERY"


class RequestStatus(str, enum.Enum):
    PENDING = "PENDING"
    APPROVED = "APPROVED"
    DECLINED = "DECLINED"
    CANCELLED = "CANCELLED"
    CLOSED = "CLOSED"
    COMPLETED = "COMPLETED"


class DeliveryStatus(str, enum.Enum):
    OPEN = "OPEN"
    CLAIMED = "CLAIMED"
    PICKED_UP = "PICKED_UP"
    DELIVERED = "DELIVERED"
    CANCELLED = "CANCELLED"


def _enum(e: type[enum.Enum]) -> SAEnum:
    return SAEnum(e, native_enum=False, length=30, values_callable=lambda x: [i.value for i in x])


def _uuid_pk() -> Mapped[uuid.UUID]:
    return mapped_column(Uuid, primary_key=True, default=uuid.uuid4)


class TimestampMixin:
    created_at: Mapped[datetime] = mapped_column(UTCDateTime, default=utcnow)
    updated_at: Mapped[datetime] = mapped_column(UTCDateTime, default=utcnow, onupdate=utcnow)


class User(Base, TimestampMixin):
    __tablename__ = "users"

    id: Mapped[uuid.UUID] = _uuid_pk()
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True)
    password_hash: Mapped[str] = mapped_column(String(255))
    role: Mapped[Role] = mapped_column(_enum(Role))
    status: Mapped[UserStatus] = mapped_column(_enum(UserStatus))
    org_name: Mapped[str | None] = mapped_column(String(255), nullable=True)
    contact_name: Mapped[str | None] = mapped_column(String(255), nullable=True)
    phone: Mapped[str | None] = mapped_column(String(50), nullable=True)
    address: Mapped[str | None] = mapped_column(String(500), nullable=True)

    @property
    def display_name(self) -> str:
        return self.org_name or self.contact_name or self.email


class Listing(Base, TimestampMixin):
    __tablename__ = "listings"

    id: Mapped[uuid.UUID] = _uuid_pk()
    donor_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id"), index=True)
    title: Mapped[str] = mapped_column(String(200))
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    category: Mapped[Category] = mapped_column(_enum(Category))
    quantity_total: Mapped[Decimal] = mapped_column(Numeric(12, 3))
    quantity_reserved: Mapped[Decimal] = mapped_column(Numeric(12, 3), default=Decimal("0"))
    unit: Mapped[str] = mapped_column(String(30))
    expiry_at: Mapped[datetime] = mapped_column(UTCDateTime, index=True)
    pickup_address: Mapped[str] = mapped_column(String(500))
    pickup_window_start: Mapped[datetime] = mapped_column(UTCDateTime)
    pickup_window_end: Mapped[datetime] = mapped_column(UTCDateTime)
    allergen_notes: Mapped[str] = mapped_column(String(500), default="None")
    status: Mapped[ListingStatus] = mapped_column(_enum(ListingStatus), default=ListingStatus.AVAILABLE, index=True)

    donor: Mapped[User] = relationship("User", foreign_keys=[donor_id])

    @property
    def quantity_remaining(self) -> Decimal:
        return Decimal(self.quantity_total) - Decimal(self.quantity_reserved or 0)


class DonationRequest(Base, TimestampMixin):
    __tablename__ = "donation_requests"
    __table_args__ = (
        Index(
            "uq_active_request_per_ngo",
            "listing_id",
            "ngo_id",
            unique=True,
            postgresql_where=text("status IN ('PENDING', 'APPROVED')"),
            sqlite_where=text("status IN ('PENDING', 'APPROVED')"),
        ),
    )

    id: Mapped[uuid.UUID] = _uuid_pk()
    listing_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("listings.id"), index=True)
    ngo_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id"), index=True)
    quantity: Mapped[Decimal] = mapped_column(Numeric(12, 3))
    fulfilment: Mapped[Fulfilment] = mapped_column(_enum(Fulfilment))
    dropoff_address: Mapped[str | None] = mapped_column(String(500), nullable=True)
    status: Mapped[RequestStatus] = mapped_column(_enum(RequestStatus), default=RequestStatus.PENDING, index=True)
    pickup_time: Mapped[datetime | None] = mapped_column(UTCDateTime, nullable=True)
    decline_reason: Mapped[str | None] = mapped_column(String(500), nullable=True)
    completed_at: Mapped[datetime | None] = mapped_column(UTCDateTime, nullable=True)

    listing: Mapped[Listing] = relationship("Listing", foreign_keys=[listing_id])
    ngo: Mapped[User] = relationship("User", foreign_keys=[ngo_id])


class DeliveryTask(Base, TimestampMixin):
    __tablename__ = "delivery_tasks"

    id: Mapped[uuid.UUID] = _uuid_pk()
    request_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("donation_requests.id"), unique=True)
    volunteer_id: Mapped[uuid.UUID | None] = mapped_column(ForeignKey("users.id"), nullable=True, index=True)
    status: Mapped[DeliveryStatus] = mapped_column(_enum(DeliveryStatus), default=DeliveryStatus.OPEN, index=True)
    claimed_at: Mapped[datetime | None] = mapped_column(UTCDateTime, nullable=True)
    picked_up_at: Mapped[datetime | None] = mapped_column(UTCDateTime, nullable=True)
    delivered_at: Mapped[datetime | None] = mapped_column(UTCDateTime, nullable=True)

    request: Mapped[DonationRequest] = relationship("DonationRequest", foreign_keys=[request_id])
    volunteer: Mapped[User | None] = relationship("User", foreign_keys=[volunteer_id])


class Notification(Base):
    __tablename__ = "notifications"

    id: Mapped[uuid.UUID] = _uuid_pk()
    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id"), index=True)
    type: Mapped[str] = mapped_column(String(50))
    message: Mapped[str] = mapped_column(String(500))
    related_type: Mapped[str | None] = mapped_column(String(50), nullable=True)
    related_id: Mapped[uuid.UUID | None] = mapped_column(Uuid, nullable=True)
    is_read: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(UTCDateTime, default=utcnow, index=True)


class DonationHistory(Base):
    __tablename__ = "donation_history"

    id: Mapped[uuid.UUID] = _uuid_pk()
    request_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("donation_requests.id"), unique=True)
    donor_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id"), index=True)
    ngo_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id"), index=True)
    volunteer_id: Mapped[uuid.UUID | None] = mapped_column(ForeignKey("users.id"), nullable=True, index=True)
    listing_title: Mapped[str] = mapped_column(String(200))
    category: Mapped[Category] = mapped_column(_enum(Category))
    quantity: Mapped[Decimal] = mapped_column(Numeric(12, 3))
    unit: Mapped[str] = mapped_column(String(30))
    final_status: Mapped[RequestStatus] = mapped_column(_enum(RequestStatus))
    occurred_at: Mapped[datetime] = mapped_column(UTCDateTime, default=utcnow, index=True)

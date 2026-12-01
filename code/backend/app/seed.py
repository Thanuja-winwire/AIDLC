"""Seed the initial admin and default tariffs on first start."""
from decimal import Decimal

from sqlalchemy import select
from sqlalchemy.orm import Session

from .config import get_settings
from .models import Role, Tariff, User, VehicleType
from .security import hash_password

DEFAULT_TARIFFS = {
    VehicleType.CAR: (Decimal("3.00"), Decimal("2.00"), Decimal("20.00")),
    VehicleType.MOTORCYCLE: (Decimal("1.50"), Decimal("1.00"), Decimal("10.00")),
    VehicleType.TRUCK: (Decimal("5.00"), Decimal("3.50"), Decimal("35.00")),
}


def seed(db: Session) -> None:
    s = get_settings()
    email = s.admin_email.lower()
    if db.scalar(select(User).where(User.email == email)) is None:
        db.add(
            User(
                email=email,
                password_hash=hash_password(s.admin_password),
                full_name="System Administrator",
                role=Role.ADMIN,
            )
        )
    for vtype, (first, add, cap) in DEFAULT_TARIFFS.items():
        exists = db.scalar(
            select(Tariff).where(Tariff.vehicle_type == vtype, Tariff.is_active.is_(True))
        )
        if exists is None:
            db.add(Tariff(vehicle_type=vtype, first_hour_rate=first, additional_hour_rate=add, daily_max=cap))
    db.commit()

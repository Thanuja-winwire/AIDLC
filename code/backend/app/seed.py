import secrets
from decimal import Decimal

from sqlalchemy.orm import Session

from .config import settings
from .models import Role, Tariff, User
from .security import hash_password


def seed_admin(db: Session) -> None:
    """Create the first Admin from environment configuration if it does not exist."""
    if db.query(User).filter(User.email == settings.admin_email).first():
        return
    password = settings.admin_password
    if not password:
        password = secrets.token_urlsafe(12) + "a1"
        print(f"Generated initial admin password for {settings.admin_email}: {password}")
    db.add(User(email=settings.admin_email, password_hash=hash_password(password),
                full_name="Administrator", role=Role.ADMIN))
    db.commit()


def seed_tariffs(db: Session) -> None:
    """Provide starter tariffs so the system is usable; Admin can change them."""
    if db.query(Tariff).count():
        return
    for vtype, first, extra, cap in (("CAR", "5.00", "3.00", "30.00"),
                                     ("MOTORCYCLE", "2.00", "1.00", "10.00"),
                                     ("TRUCK", "8.00", "5.00", "50.00")):
        db.add(Tariff(vehicle_type=vtype, first_hour_rate=Decimal(first),
                      additional_hour_rate=Decimal(extra), daily_max=Decimal(cap)))
    db.commit()

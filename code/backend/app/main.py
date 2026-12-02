from contextlib import asynccontextmanager
from decimal import Decimal

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import Base, SessionLocal, engine
from app.errors import register_error_handlers
from app.models import Rate, Role, User, VehicleType
from app.routers import (
    auth, inventory, rates, reports, reservations, sessions, users, vehicles, violations,
)
from app.security import hash_password


def seed(db) -> None:
    """Create the default admin and default hourly rates when missing."""
    if db.query(User).filter(User.username == settings.ADMIN_USERNAME).first() is None:
        db.add(User(
            username=settings.ADMIN_USERNAME,
            password_hash=hash_password(settings.ADMIN_PASSWORD),
            full_name=settings.ADMIN_FULL_NAME,
            role=Role.admin,
        ))
    for vtype, rate in settings.DEFAULT_RATES.items():
        if db.query(Rate).filter(Rate.vehicle_type == VehicleType(vtype)).first() is None:
            db.add(Rate(vehicle_type=VehicleType(vtype), hourly_rate=Decimal(rate)))
    db.commit()


def init_db() -> None:
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        seed(db)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    init_db()
    yield


app = FastAPI(title="Parking Management System", version="1.0.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
register_error_handlers(app)

for module in (auth, users, inventory, vehicles, reservations, sessions, rates, violations, reports):
    app.include_router(module.router, prefix="/api")


@app.get("/api/health")
def health():
    return {"status": "ok"}

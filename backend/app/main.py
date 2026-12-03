from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import select
from sqlalchemy.orm import Session

from app import models  # noqa: F401  (registers tables on Base.metadata)
from app.config import settings
from app.database import Base, SessionLocal, engine
from app.models import User
from app.routers import auth, customers, feedback, orders, users
from app.security import hash_password


def seed_admin(db: Session) -> User:
    """Create the initial Admin account if no user with the configured email exists."""
    existing = db.scalar(select(User).where(User.email == settings.admin_email.lower()))
    if existing is not None:
        return existing
    admin = User(
        name=settings.admin_name,
        email=settings.admin_email.lower(),
        phone="",
        password_hash=hash_password(settings.admin_password),
        role="admin",
        is_active=True,
    )
    db.add(admin)
    db.commit()
    db.refresh(admin)
    return admin


def startup() -> None:
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        seed_admin(db)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    startup()
    yield


def create_app() -> FastAPI:
    app = FastAPI(title="Laundry Management API", lifespan=lifespan)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    app.include_router(auth.router, prefix="/api")
    app.include_router(users.router, prefix="/api")
    app.include_router(customers.router, prefix="/api")
    app.include_router(feedback.router)

    @app.get("/api/health")
    def health():
        return {"status": "ok"}

    app.include_router(orders.router)
    return app


app = create_app()

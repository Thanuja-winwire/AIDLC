from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from . import models
from .config import settings
from .database import Base, SessionLocal, engine
from .routers import slots
from .security import hash_password


def seed_admin() -> None:
    """Create the initial admin account when no user exists yet."""
    with SessionLocal() as db:
        if db.query(models.User).count() == 0:
            db.add(
                models.User(
                    name="Administrator",
                    email=settings.admin_email.lower(),
                    password_hash=hash_password(settings.admin_password),
                    role="admin",
                    is_active=True,
                )
            )
            db.commit()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    Base.metadata.create_all(bind=engine)
    seed_admin()
    yield


def create_app() -> FastAPI:
    app = FastAPI(title="Laundry Management API", lifespan=lifespan)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    app.include_router(slots.router, prefix="/api")
    return app


app = create_app()

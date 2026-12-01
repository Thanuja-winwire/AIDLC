from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.admin.router import router as admin_router
from app.auth_users.router import router as auth_router
from app.auth_users.service import seed_admin
from app.core import models  # noqa: F401  (register tables)
from app.core.config import get_settings
from app.core.db import Base, SessionLocal, engine
from app.core.errors import install_error_handlers
from app.deliveries.router import router as deliveries_router
from app.history_notifications.router import notifications_router
from app.history_notifications.router import router as history_router
from app.listings.router import router as listings_router
from app.requests.router import router as requests_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    settings = get_settings()
    Base.metadata.create_all(engine)
    with SessionLocal() as db:
        seed_admin(db, settings.admin_email, settings.admin_password)
    scheduler = None
    if settings.run_scheduler:
        from app.expiry_job.scheduler import start_scheduler

        scheduler = start_scheduler()
    yield
    if scheduler:
        scheduler.shutdown(wait=False)


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(title="Food Rescue Platform", lifespan=lifespan)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[o.strip() for o in settings.cors_origins.split(",")],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    install_error_handlers(app)
    for r in (
        auth_router,
        listings_router,
        requests_router,
        deliveries_router,
        history_router,
        notifications_router,
        admin_router,
    ):
        app.include_router(r)

    @app.get("/health")
    def health():
        return {"status": "ok"}

    return app


app = create_app()

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app import models  # noqa: F401  (register tables on Base.metadata)
from app.config import settings
from app.database import Base, SessionLocal, engine
from app.routers import (
    auth,
    customers,
    dashboard,
    interactions,
    leads,
    pipeline,
    reminders,
    reports,
)
from app.seed import run_seed


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        run_seed(db)
    yield


def create_app() -> FastAPI:
    app = FastAPI(title="CRM API", version="1.0.0", lifespan=lifespan)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origin_list,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @app.get("/api/health")
    def health():
        return {"status": "ok"}

    for module in (auth, customers, leads, pipeline, reminders, interactions, reports, dashboard):
        app.include_router(module.router)
    return app


app = create_app()

import importlib

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app import models  # noqa: F401  (registers tables)
from app.config import get_settings
from app.database import Base, engine

# Routers are owned by different stories; register whichever are present.
ROUTER_MODULES = ["auth", "categories", "expenses", "summary"]


def create_app() -> FastAPI:
    app = FastAPI(title="Expense Tracker")
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[get_settings().frontend_origin],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    Base.metadata.create_all(bind=engine)
    for name in ROUTER_MODULES:
        try:
            module = importlib.import_module(f"app.routers.{name}")
        except ModuleNotFoundError as exc:
            if exc.name != f"app.routers.{name}":
                raise
            continue
        app.include_router(module.router)
    return app


app = create_app()

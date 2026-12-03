import importlib

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app import models  # noqa: F401  (register tables)
from app.config import settings
from app.database import Base, engine

# Routers owned by other stories; register whichever are present.
OPTIONAL_ROUTER_MODULES = ["categories", "expenses", "summary"]


def create_app() -> FastAPI:
    app = FastAPI(title="Expense Tracker API")
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origin_list,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    Base.metadata.create_all(bind=engine)

    from app.routers import auth

    app.include_router(auth.router, prefix="/api/auth", tags=["auth"])

    for name in OPTIONAL_ROUTER_MODULES:
        try:
            module = importlib.import_module(f"app.routers.{name}")
        except ModuleNotFoundError as exc:
            if exc.name != f"app.routers.{name}":
                raise
            continue
        app.include_router(module.router)
    return app


app = create_app()

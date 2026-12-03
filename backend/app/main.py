"""FastAPI app factory."""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from . import models  # noqa: F401  (register tables on Base)
from .database import Base, engine
from .routers import customers


def create_app() -> FastAPI:
    app = FastAPI(title="Laundry Service API")
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["http://localhost:5173"],
        allow_methods=["*"],
        allow_headers=["*"],
    )
    Base.metadata.create_all(bind=engine)
    app.include_router(customers.router, prefix="/api")
    return app


app = create_app()

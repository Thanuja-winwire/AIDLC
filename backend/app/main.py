from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from . import models  # noqa: F401  (register tables)
from .database import Base, engine
from .routers import orders


def create_app() -> FastAPI:
    app = FastAPI(title="Laundry Management API")
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["http://localhost:5173"],
        allow_methods=["*"],
        allow_headers=["*"],
    )
    Base.metadata.create_all(bind=engine)
    app.include_router(orders.router, prefix="/api")
    return app


app = create_app()

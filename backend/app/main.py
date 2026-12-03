from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from . import models  # noqa: F401  (register tables)
from .config import settings
from .database import Base, engine
from .routers import feedback


def create_app() -> FastAPI:
    app = FastAPI(title="Laundry Management API")
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    Base.metadata.create_all(bind=engine)
    app.include_router(feedback.router)

    @app.get("/api/health")
    def health():
        return {"status": "ok"}

    return app


app = create_app()

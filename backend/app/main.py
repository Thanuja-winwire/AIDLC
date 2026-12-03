from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app import models  # noqa: F401  (register tables)
from app.config import settings
from app.database import Base, engine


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
    return app


app = create_app()

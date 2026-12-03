from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app import models  # noqa: F401  (registers tables)
from app.config import get_settings
from app.database import Base, engine
from app.routers import categories, expenses


def create_app() -> FastAPI:
    app = FastAPI(title="Expense Tracker API")
    origins = [o.strip() for o in get_settings().cors_origins.split(",") if o.strip()]
    app.add_middleware(
        CORSMiddleware,
        allow_origins=origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    Base.metadata.create_all(bind=engine)

    @app.get("/health")
    def health():
        return {"status": "ok"}

    app.include_router(expenses.router)
    app.include_router(categories.router)
    # US-1 registers the auth router here when merged.
    return app


app = create_app()

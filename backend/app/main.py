from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.database import init_db
from app.routers import auth


def create_app() -> FastAPI:
    settings = get_settings()
    init_db()

    origins = [o.strip() for o in settings.cors_origins.split(",") if o.strip()]
    if settings.frontend_origin not in origins:
        origins.append(settings.frontend_origin)

    app = FastAPI(title="Expense Tracker API")
    app.add_middleware(
        CORSMiddleware,
        allow_origins=origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    app.include_router(auth.router, prefix="/api/auth", tags=["auth"])

    @app.get("/api/health")
    def health():
        return {"status": "ok"}

    @app.get("/health")
    def health_root():
        return {"status": "ok"}

    return app


app = create_app()

from fastapi import APIRouter, FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app import models  # noqa: F401  (registers tables on Base)
from app.assessments.router import router as assessments_router
from app.auth.router import router as auth_router
from app.core.config import settings
from app.core.database import Base, engine
from app.core.errors import register_error_handlers
from app.enrollment.router import router as enrollment_router


def create_app() -> FastAPI:
    app = FastAPI(title="Meridian Learning Portal")
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.CORS_ORIGINS,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    register_error_handlers(app)

    api = APIRouter(prefix="/api")

    @api.get("/health")
    def api_health():
        return {"status": "ok"}

    # Each story registers its feature router here.
    api.include_router(auth_router)
    api.include_router(enrollment_router)
    api.include_router(assessments_router)
    app.include_router(api)

    @app.get("/health")
    def health():
        return {"status": "ok"}

    Base.metadata.create_all(bind=engine)
    return app


app = create_app()

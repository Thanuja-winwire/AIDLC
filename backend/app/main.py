from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app import models  # noqa: F401  (registers tables)
from app.config import settings
from app.database import Base, engine
from app.routers import auth, certificates, courses, enrollments, quizzes, users


def create_app() -> FastAPI:
    app = FastAPI(title="LMS API")
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[o.strip() for o in settings.CORS_ORIGINS.split(",")],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    Base.metadata.create_all(bind=engine)
    app.include_router(auth.router)
    app.include_router(users.router)
    app.include_router(quizzes.router)
    app.include_router(courses.router, prefix="/api")
    app.include_router(enrollments.router, prefix="/api")
    app.include_router(certificates.router)

    @app.get("/api/health")
    def health():
        return {"status": "ok"}

    return app


app = create_app()

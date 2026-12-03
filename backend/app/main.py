from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from . import models  # noqa: F401  (register tables)
from .config import settings
from .database import Base, SessionLocal, engine
from .security import hash_password


def seed_admin() -> None:
    db = SessionLocal()
    try:
        if not db.query(models.User).filter_by(email=settings.admin_email).first():
            db.add(
                models.User(
                    name="Admin",
                    email=settings.admin_email,
                    phone="",
                    password_hash=hash_password(settings.admin_password),
                    role="admin",
                )
            )
            db.commit()
    finally:
        db.close()


def create_app() -> FastAPI:
    app = FastAPI(title="Laundry Management API")
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["http://localhost:5173"],
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @app.on_event("startup")
    def _startup() -> None:
        Base.metadata.create_all(bind=engine)
        seed_admin()

    @app.get("/api/health")
    def health():
        return {"status": "ok"}

    return app


app = create_app()

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.database import SessionLocal, init_db
from app.core.errors import register_error_handlers
from app.core.seed import seed_admin
from app.routers import admin, auth, contracts, dashboard, deliverables, messages, milestones, payments, projects, proposals


@asynccontextmanager
async def lifespan(_: FastAPI):
    init_db()
    with SessionLocal() as db:
        seed_admin(db, settings)
    yield


app = FastAPI(title="Freelance Marketplace API", version="1.0.0", lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=settings.cors_origins, allow_credentials=True, allow_methods=["*"], allow_headers=["*"])
register_error_handlers(app)

for module in (auth, admin, projects, proposals, contracts, milestones, deliverables, messages, payments, dashboard):
    app.include_router(module.router)


@app.get("/api/health", tags=["health"])
def health():
    return {"status": "ok"}

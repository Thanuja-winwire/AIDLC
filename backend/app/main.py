from contextlib import asynccontextmanager

from fastapi import APIRouter, FastAPI
from fastapi.middleware.cors import CORSMiddleware

import app.models  # noqa: F401  (registers tables on Base.metadata)
from app.core.config import settings
from app.core.database import Base, engine
from app.routers import auth, dashboard, feedback, order_feedback, orders, users

api_router = APIRouter(prefix="/api")
api_router.include_router(auth.router)
api_router.include_router(orders.router)
api_router.include_router(order_feedback.router)
api_router.include_router(dashboard.router)
api_router.include_router(feedback.router)
api_router.include_router(users.router)


@api_router.get("/health")
def health():
    return {"status": "ok"}


@asynccontextmanager
async def lifespan(_: FastAPI):
    Base.metadata.create_all(bind=engine)  # no migrations, per architecture
    yield


app = FastAPI(title="Laundry Management API", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(api_router)


@app.get("/health", tags=["system"])
def root_health() -> dict:
    return {"status": "ok"}

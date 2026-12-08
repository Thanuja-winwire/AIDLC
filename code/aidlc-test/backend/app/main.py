from contextlib import asynccontextmanager

from fastapi import APIRouter, FastAPI
from fastapi.middleware.cors import CORSMiddleware

import app.models  # noqa: F401  (register tables)
from app.core.config import CORS_ORIGINS
from app.core.database import Base, engine
from app.routers import assignments, deliveries, order_management, payments, services


@asynccontextmanager
async def lifespan(_: FastAPI):
    Base.metadata.create_all(engine)
    yield


app = FastAPI(title="Laundry Management API", lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=CORS_ORIGINS, allow_methods=["*"], allow_headers=["*"])

api = APIRouter(prefix="/api")
api.include_router(payments.router)
api.include_router(assignments.router)
api.include_router(services.router)
api.include_router(deliveries.router)
api.include_router(order_management.router)
app.include_router(api)


@app.get("/health")
def health():
    return {"status": "ok"}

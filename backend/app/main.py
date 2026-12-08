from fastapi import APIRouter, FastAPI
from fastapi.middleware.cors import CORSMiddleware

import app.models  # noqa: F401  (register tables)
from app.core.database import Base, engine
from app.routers import services

Base.metadata.create_all(engine)

app = FastAPI(title="Service Orders API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

api = APIRouter(prefix="/api")
api.include_router(services.router)
app.include_router(api)


@app.get("/health")
def health():
    return {"status": "ok"}

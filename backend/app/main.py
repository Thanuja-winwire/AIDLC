from fastapi import FastAPI

from .database import Base, engine
from . import models  # noqa: F401  (registers tables on Base.metadata)
from .routers import orders

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Laundry Management")
app.include_router(orders.router)


@app.get("/api/health")
def health():
    return {"status": "ok"}

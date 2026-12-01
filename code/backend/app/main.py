import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

from . import models  # noqa: F401  (register tables)
from .config import settings
from .database import Base, SessionLocal, engine
from .routers import areas, audit, auth, parking, reports, reservations, tariffs, users, vehicles, violations
from .seed import seed_admin, seed_tariffs
from .services import AppError

log = logging.getLogger("parking")


def init_db() -> None:
    Base.metadata.create_all(engine)
    with SessionLocal() as db:
        seed_admin(db)
        seed_tariffs(db)


@asynccontextmanager
async def lifespan(_: FastAPI):
    init_db()
    yield


app = FastAPI(title="Parking Management System", version="1.0.0", lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=settings.cors_origins, allow_credentials=False,
                   allow_methods=["*"], allow_headers=["*"])


def _err(status: int, code: str, message: str, details=None):
    body = {"error": {"code": code, "message": message}}
    if details:
        body["error"]["details"] = details
    return JSONResponse(status_code=status, content=body)


@app.exception_handler(AppError)
async def app_error(_: Request, exc: AppError):
    return _err(exc.status_code, exc.code, exc.message)


@app.exception_handler(RequestValidationError)
async def validation_error(_: Request, exc: RequestValidationError):
    details = [{"field": ".".join(str(p) for p in e["loc"][1:]), "message": e["msg"].replace("Value error, ", "")}
               for e in exc.errors()]
    return _err(422, "VALIDATION", "Invalid input", details)


@app.exception_handler(StarletteHTTPException)
async def http_error(_: Request, exc: StarletteHTTPException):
    codes = {401: "UNAUTHENTICATED", 403: "FORBIDDEN", 404: "NOT_FOUND", 405: "METHOD_NOT_ALLOWED"}
    return _err(exc.status_code, codes.get(exc.status_code, "ERROR"), str(exc.detail))


@app.exception_handler(Exception)
async def unhandled(_: Request, exc: Exception):
    log.exception("Unhandled error")  # BR-33: details are logged, never returned
    return _err(500, "INTERNAL", "Something went wrong")


@app.get("/api/health")
def health():
    return {"status": "ok"}


for r in (auth, users, areas, vehicles, reservations, parking, tariffs, violations, reports, audit):
    app.include_router(r.router, prefix="/api")

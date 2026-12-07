"""FastAPI app factory for the library app."""
from pathlib import Path
from typing import List

from fastapi import FastAPI, Query
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from . import services
from .schemas import BookOut

STATIC_DIR = Path(__file__).resolve().parent / "static"


def create_app() -> FastAPI:
    app = FastAPI(title="Library")

    @app.get("/api/books", response_model=List[BookOut])
    def list_books(q: str = Query("", description="Part of a title or author")):
        return services.search_books(q)

    app.mount("/static", StaticFiles(directory=str(STATIC_DIR), check_dir=False), name="static")

    @app.get("/", include_in_schema=False)
    def index():
        return FileResponse(STATIC_DIR / "index.html")

    return app


app = create_app()

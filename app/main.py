"""FastAPI app factory, routes and error handlers."""
from pathlib import Path

from fastapi import FastAPI, Query, Request
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

from app import models, services
from app.schemas import BookOut, BorrowIn

STATIC_DIR = Path(__file__).resolve().parent / "static"


def create_app() -> FastAPI:
    models.init_db()
    app = FastAPI(title="Library Catalogue")

    @app.exception_handler(services.NotFound)
    async def _not_found(_: Request, exc: services.NotFound):
        return JSONResponse(status_code=404, content={"detail": str(exc)})

    @app.exception_handler(services.AlreadyBorrowed)
    @app.exception_handler(services.NotBorrowed)
    async def _conflict(_: Request, exc: Exception):
        return JSONResponse(status_code=409, content={"detail": str(exc)})

    @app.get("/api/books", response_model=list[BookOut])
    def list_books(q: str = Query("", description="Part of a title or author")):
        return services.search_books(q)

    @app.get("/api/books/{book_id}", response_model=BookOut)
    def get_book(book_id: int):
        return services.get_book(book_id)

    @app.post("/api/books/{book_id}/borrow", response_model=BookOut)
    def borrow_book(book_id: int, payload: BorrowIn):
        return services.borrow_book(book_id, payload)

    @app.post("/api/books/{book_id}/return", response_model=BookOut)
    def return_book(book_id: int):
        return services.return_book(book_id)

    app.mount("/static", StaticFiles(directory=str(STATIC_DIR), check_dir=False), name="static")

    @app.get("/", include_in_schema=False)
    def index():
        return FileResponse(STATIC_DIR / "index.html")

    return app


app = create_app()

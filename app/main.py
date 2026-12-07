"""FastAPI app factory, routes and error handlers."""
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse

from app import models, services
from app.schemas import BookOut, BorrowIn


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
    def list_books():
        return services.list_books()

    @app.get("/api/books/{book_id}", response_model=BookOut)
    def get_book(book_id: int):
        return services.get_book(book_id)

    @app.post("/api/books/{book_id}/borrow", response_model=BookOut)
    def borrow_book(book_id: int, payload: BorrowIn):
        return services.borrow_book(book_id, payload)

    @app.post("/api/books/{book_id}/return", response_model=BookOut)
    def return_book(book_id: int):
        return services.return_book(book_id)

    return app


app = create_app()

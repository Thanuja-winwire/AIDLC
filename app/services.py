"""Book service: business logic and domain errors."""
from app import models
from app.schemas import BookOut, BorrowIn


class NotFound(Exception):
    def __init__(self, book_id: int):
        super().__init__(f"Book {book_id} not found")


class AlreadyBorrowed(Exception):
    def __init__(self, book_id: int):
        super().__init__(f"Book {book_id} is already borrowed")


class NotBorrowed(Exception):
    def __init__(self, book_id: int):
        super().__init__(f"Book {book_id} is not borrowed")


def list_books() -> list[BookOut]:
    return [BookOut.from_row(r) for r in models.list_books()]


def search_books(q: str = "") -> list[BookOut]:
    """Books whose title or author contains q (case-insensitive); all if q is empty."""
    return [BookOut.from_row(r) for r in models.search_books(q)]


def get_book(book_id: int) -> BookOut:
    row = models.get_book(book_id)
    if row is None:
        raise NotFound(book_id)
    return BookOut.from_row(row)


def borrow_book(book_id: int, payload: BorrowIn) -> BookOut:
    row = models.get_book(book_id)
    if row is None:
        raise NotFound(book_id)
    if row["borrowed"]:
        raise AlreadyBorrowed(book_id)
    row = models.set_borrowed(book_id, payload.borrower_name, payload.due_date.isoformat())
    return BookOut.from_row(row)


def return_book(book_id: int) -> BookOut:
    row = models.get_book(book_id)
    if row is None:
        raise NotFound(book_id)
    if not row["borrowed"]:
        raise NotBorrowed(book_id)
    return BookOut.from_row(models.set_returned(book_id))

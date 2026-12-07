"""SQLite repository for books (sqlite3)."""
import os
import sqlite3
from contextlib import contextmanager
from pathlib import Path

_DEFAULT_DB = str(Path(__file__).resolve().parent.parent / "books.db")

_SCHEMA = """
CREATE TABLE IF NOT EXISTS books (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    author TEXT NOT NULL,
    genre TEXT NOT NULL,
    publication_date TEXT NOT NULL,
    borrowed INTEGER NOT NULL DEFAULT 0,
    borrower_name TEXT NULL,
    due_date TEXT NULL
)
"""


def db_path() -> str:
    """Database file path; overridable with the BOOKS_DB env var."""
    return os.environ.get("BOOKS_DB") or _DEFAULT_DB


@contextmanager
def _connect():
    conn = sqlite3.connect(db_path())
    conn.row_factory = sqlite3.Row
    try:
        yield conn
        conn.commit()
    finally:
        conn.close()


def _to_dict(row: sqlite3.Row | None) -> dict | None:
    if row is None:
        return None
    book = dict(row)
    book["borrowed"] = bool(book["borrowed"])
    return book


def init_db(path: str | None = None) -> None:
    """Create the books table if absent."""
    with sqlite3.connect(path or db_path()) as conn:
        conn.execute(_SCHEMA)


def create_book(data: dict) -> dict:
    with _connect() as conn:
        cur = conn.execute(
            "INSERT INTO books (title, author, genre, publication_date) VALUES (?, ?, ?, ?)",
            (data["title"], data["author"], data["genre"], data["publication_date"]),
        )
        row = conn.execute("SELECT * FROM books WHERE id = ?", (cur.lastrowid,)).fetchone()
    return _to_dict(row)


def list_books() -> list[dict]:
    with _connect() as conn:
        rows = conn.execute(
            "SELECT * FROM books ORDER BY title COLLATE NOCASE, id"
        ).fetchall()
    return [_to_dict(r) for r in rows]


def get_book(book_id: int) -> dict | None:
    with _connect() as conn:
        row = conn.execute("SELECT * FROM books WHERE id = ?", (book_id,)).fetchone()
    return _to_dict(row)


def set_borrowed(book_id: int, borrower_name: str, due_date: str) -> dict | None:
    with _connect() as conn:
        conn.execute(
            "UPDATE books SET borrowed = 1, borrower_name = ?, due_date = ? WHERE id = ?",
            (borrower_name, due_date, book_id),
        )
        row = conn.execute("SELECT * FROM books WHERE id = ?", (book_id,)).fetchone()
    return _to_dict(row)


def set_returned(book_id: int) -> dict | None:
    with _connect() as conn:
        conn.execute(
            "UPDATE books SET borrowed = 0, borrower_name = NULL, due_date = NULL WHERE id = ?",
            (book_id,),
        )
        row = conn.execute("SELECT * FROM books WHERE id = ?", (book_id,)).fetchone()
    return _to_dict(row)

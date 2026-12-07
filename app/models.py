"""SQLite repository for books (sqlite3)."""
import os
import sqlite3
from contextlib import contextmanager
from pathlib import Path
from typing import Optional

_DEFAULT_DB = str(Path(__file__).resolve().parent.parent / "books.db")
DEFAULT_DB = Path(_DEFAULT_DB)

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
SCHEMA = _SCHEMA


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


def get_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(db_path())
    conn.row_factory = sqlite3.Row
    conn.execute(_SCHEMA)
    return conn


def _to_dict(row: sqlite3.Row | None) -> dict | None:
    if row is None:
        return None
    book = dict(row)
    book["borrowed"] = bool(book["borrowed"])
    return book


def row_to_book(row: sqlite3.Row) -> dict:
    book = _to_dict(row)
    book["availability"] = "Borrowed" if book["borrowed"] else "Available"
    return book


def init_db(path: str | None = None) -> None:
    """Create the books table if absent."""
    conn = sqlite3.connect(path or db_path())
    try:
        conn.execute(_SCHEMA)
        conn.commit()
    finally:
        conn.close()


def create_book(data: dict) -> dict:
    with _connect() as conn:
        cur = conn.execute(
            "INSERT INTO books (title, author, genre, publication_date) VALUES (?, ?, ?, ?)",
            (data["title"], data["author"], data["genre"], data["publication_date"]),
        )
        row = conn.execute("SELECT * FROM books WHERE id = ?", (cur.lastrowid,)).fetchone()
    return _to_dict(row)


def insert_book(
    title: str,
    author: str,
    genre: str,
    publication_date: str,
    borrowed: bool = False,
    borrower_name: Optional[str] = None,
    due_date: Optional[str] = None,
) -> dict:
    conn = get_connection()
    try:
        cur = conn.execute(
            "INSERT INTO books (title, author, genre, publication_date, borrowed,"
            " borrower_name, due_date) VALUES (?, ?, ?, ?, ?, ?, ?)",
            (title, author, genre, publication_date, int(borrowed), borrower_name, due_date),
        )
        conn.commit()
        row = conn.execute("SELECT * FROM books WHERE id = ?", (cur.lastrowid,)).fetchone()
        return row_to_book(row)
    finally:
        conn.close()


def list_books() -> list[dict]:
    with _connect() as conn:
        rows = conn.execute(
            "SELECT * FROM books ORDER BY title COLLATE NOCASE, id"
        ).fetchall()
    return [_to_dict(r) for r in rows]


def _escape_like(text: str) -> str:
    return text.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")


def search_books(q: str = "") -> list:
    """Case-insensitive substring match on title or author; empty query returns all."""
    term = (q or "").strip()
    if not term:
        return list_books()
    pattern = f"%{_escape_like(term.lower())}%"
    with _connect() as conn:
        rows = conn.execute(
            "SELECT * FROM books WHERE (lower(title) LIKE ? ESCAPE '\\'"
            " OR lower(author) LIKE ? ESCAPE '\\') ORDER BY title COLLATE NOCASE, id",
            (pattern, pattern),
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

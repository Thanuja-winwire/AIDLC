"""SQLite repository for books."""
import os
import sqlite3
from pathlib import Path
from typing import Optional

DEFAULT_DB = Path(__file__).resolve().parent.parent / "books.db"

SCHEMA = """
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
    """Database file path; BOOKS_DB overrides the default (tests use a temp file)."""
    return os.environ.get("BOOKS_DB") or str(DEFAULT_DB)


def get_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(db_path())
    conn.row_factory = sqlite3.Row
    conn.execute(SCHEMA)
    return conn


def row_to_book(row: sqlite3.Row) -> dict:
    borrowed = bool(row["borrowed"])
    return {
        "id": row["id"],
        "title": row["title"],
        "author": row["author"],
        "genre": row["genre"],
        "publication_date": row["publication_date"],
        "borrowed": borrowed,
        "availability": "Borrowed" if borrowed else "Available",
        "borrower_name": row["borrower_name"],
        "due_date": row["due_date"],
    }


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


def _escape_like(text: str) -> str:
    return text.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")


def search_books(q: str = "") -> list:
    """Case-insensitive substring match on title or author; empty query returns all."""
    term = (q or "").strip()
    conn = get_connection()
    try:
        if not term:
            rows = conn.execute("SELECT * FROM books ORDER BY id").fetchall()
        else:
            pattern = f"%{_escape_like(term.lower())}%"
            rows = conn.execute(
                "SELECT * FROM books WHERE lower(title) LIKE ? ESCAPE '\\'"
                " OR lower(author) LIKE ? ESCAPE '\\' ORDER BY id",
                (pattern, pattern),
            ).fetchall()
        return [row_to_book(r) for r in rows]
    finally:
        conn.close()

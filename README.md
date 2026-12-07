# Library

A small library catalogue. This release provides book search (US-3).

## Setup

```bash
pip install -r requirements.txt
npm install
```

## Run

```bash
uvicorn app.main:app --reload --port 8000
```

Open http://localhost:8000. The API is `GET /api/books?q=`. Set `BOOKS_DB` to use a different SQLite file (default `books.db`).

## Test

```bash
python -m pytest tests
npm test
```

## Search behaviour

- Matches part of a title or author, ignoring case.
- An empty search lists every book.
- No match shows "No books found".
- Each result shows an Available or Borrowed badge.

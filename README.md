# Library Catalogue

A small library catalogue. It provides book search (US-3) and borrowing (US-2).

## Setup

```bash
pip install -r requirements.txt
npm install
```

## Run

```bash
uvicorn app.main:app --reload --port 8000
```

Open http://localhost:8000. The database file `books.db` is created in the code root; set `BOOKS_DB` to use another path.

## Test

```bash
python -m pytest tests
npm test
```

## Search behaviour (US-3)

The API is `GET /api/books?q=`.

- Matches part of a title or author, ignoring case.
- An empty search lists every book.
- No match shows "No books found".
- Each result shows an Available or Borrowed badge.

## Borrowing endpoints (US-2)
Books carry `borrowed`, `availability` ("Available" or "Borrowed"), `borrower_name` and `due_date`.

- `POST /api/books/{id}/borrow` body `{"borrower_name": "Sam", "due_date": "2030-01-31"}`
  - 200 returns the book as Borrowed. 422 if the name is blank or the due date is before today. 409 if already borrowed. 404 if the id is unknown.
- `POST /api/books/{id}/return` — 200 returns the book as Available with borrower and due date cleared. 409 if not borrowed. 404 if the id is unknown.
- `GET /api/books` and `GET /api/books/{id}` — show availability (`GET /api/books` also takes `q` for search).

# Library Catalogue

## Setup
```
pip install -r requirements.txt
```

## Run
```
uvicorn app.main:app --reload
```
The database file `books.db` is created in the code root; set `BOOKS_DB` to use another path.

## Test
```
pytest
```

## Borrowing endpoints (US-2)
Books carry `borrowed`, `availability` ("Available" or "Borrowed"), `borrower_name` and `due_date`.

- `POST /api/books/{id}/borrow` body `{"borrower_name": "Sam", "due_date": "2030-01-31"}`
  - 200 returns the book as Borrowed. 422 if the name is blank or the due date is before today. 409 if already borrowed. 404 if the id is unknown.
- `POST /api/books/{id}/return` — 200 returns the book as Available with borrower and due date cleared. 409 if not borrowed. 404 if the id is unknown.
- `GET /api/books` and `GET /api/books/{id}` — show availability (minimal form; US-1 and US-3 extend them).

from datetime import date, timedelta

import pytest
from fastapi.testclient import TestClient


@pytest.fixture()
def client(tmp_path, monkeypatch):
    monkeypatch.setenv("BOOKS_DB", str(tmp_path / "test.db"))
    from app import models
    from app.main import create_app

    c = TestClient(create_app())
    c.models = models
    return c


def _add_book(client, title="Dune"):
    return client.models.create_book(
        {"title": title, "author": "Frank Herbert", "genre": "Sci-Fi", "publication_date": "1965-08-01"}
    )["id"]


def _future(days=7):
    return (date.today() + timedelta(days=days)).isoformat()


def test_us2_ac1_borrow_available_book(client):
    book_id = _add_book(client)
    due = _future()
    r = client.post(f"/api/books/{book_id}/borrow", json={"borrower_name": "Sam", "due_date": due})
    assert r.status_code == 200
    body = r.json()
    assert body["availability"] == "Borrowed"
    assert body["borrowed"] is True
    assert body["borrower_name"] == "Sam"
    assert body["due_date"] == due


def test_us2_ac2_invalid_borrow_rejected(client):
    book_id = _add_book(client)
    past = (date.today() - timedelta(days=1)).isoformat()
    r = client.post(f"/api/books/{book_id}/borrow", json={"borrower_name": "Sam", "due_date": past})
    assert r.status_code == 422
    r = client.post(f"/api/books/{book_id}/borrow", json={"borrower_name": "  ", "due_date": _future()})
    assert r.status_code == 422
    assert client.get(f"/api/books/{book_id}").json()["availability"] == "Available"


def test_us2_ac3_borrow_twice_conflicts(client):
    book_id = _add_book(client)
    client.post(f"/api/books/{book_id}/borrow", json={"borrower_name": "Sam", "due_date": _future()})
    r = client.post(f"/api/books/{book_id}/borrow", json={"borrower_name": "Kim", "due_date": _future()})
    assert r.status_code == 409
    assert client.get(f"/api/books/{book_id}").json()["borrower_name"] == "Sam"


def test_us2_ac4_return_clears_borrower(client):
    book_id = _add_book(client)
    client.post(f"/api/books/{book_id}/borrow", json={"borrower_name": "Sam", "due_date": _future()})
    r = client.post(f"/api/books/{book_id}/return")
    assert r.status_code == 200
    body = r.json()
    assert body["availability"] == "Available"
    assert body["borrowed"] is False
    assert body["borrower_name"] is None
    assert body["due_date"] is None


def test_us2_ac5_unborrowed_book_listed_available(client):
    _add_book(client)
    r = client.get("/api/books")
    assert r.status_code == 200
    assert [b["availability"] for b in r.json()] == ["Available"]

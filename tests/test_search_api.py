"""API tests for US-3: Search books (FR-3)."""
import pytest
from fastapi.testclient import TestClient

from app import models
from app.main import create_app


@pytest.fixture()
def client(tmp_path, monkeypatch):
    monkeypatch.setenv("BOOKS_DB", str(tmp_path / "test.db"))
    models.insert_book("Dune", "Frank Herbert", "Sci-Fi", "1965-08-01")
    models.insert_book("Emma", "Jane Austen", "Classic", "1815-12-23", borrowed=True,
                       borrower_name="Sam", due_date="2030-01-01")
    models.insert_book("Persuasion", "Jane Austen", "Classic", "1817-12-20")
    return TestClient(create_app())


def titles(resp):
    return sorted(b["title"] for b in resp.json())


def test_us3_ac1_matches_title_or_author(client):
    assert titles(client.get("/api/books", params={"q": "dun"})) == ["Dune"]
    assert titles(client.get("/api/books", params={"q": "austen"})) == ["Emma", "Persuasion"]


def test_us3_ac2_search_is_case_insensitive(client):
    assert titles(client.get("/api/books", params={"q": "DUNE"})) == ["Dune"]
    assert titles(client.get("/api/books", params={"q": "jAnE"})) == ["Emma", "Persuasion"]


def test_us3_ac3_empty_query_returns_all_books(client):
    resp = client.get("/api/books", params={"q": ""})
    assert resp.status_code == 200
    assert titles(resp) == ["Dune", "Emma", "Persuasion"]
    assert titles(client.get("/api/books")) == ["Dune", "Emma", "Persuasion"]
    by_title = {b["title"]: b["availability"] for b in resp.json()}
    assert by_title["Dune"] == "Available"
    assert by_title["Emma"] == "Borrowed"


def test_us3_ac4_no_match_returns_empty_list(client):
    resp = client.get("/api/books", params={"q": "zzz-nothing"})
    assert resp.status_code == 200
    assert resp.json() == []
    assert client.get("/api/books", params={"q": "%"}).json() == []

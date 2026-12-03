def test_US4_AC1_lists_own_expenses_newest_first(client, make_user, auth, add_expense):
    alex = make_user()
    other = make_user("other@example.com")
    add_expense(alex, "2024-05-01", description="old")
    add_expense(alex, "2024-05-20", description="new-a")
    add_expense(alex, "2024-05-20", description="new-b")
    add_expense(other, "2024-05-25", description="not mine")
    auth(alex)

    res = client.get("/api/expenses")

    assert res.status_code == 200
    assert [e["description"] for e in res.json()] == ["new-b", "new-a", "old"]
    assert set(res.json()[0]) == {"id", "amount", "category", "description", "date"}


def test_US4_AC2_filters_by_category_and_month(client, make_user, auth, add_expense):
    alex = make_user()
    add_expense(alex, "2024-05-10", "Food", description="may food")
    add_expense(alex, "2024-05-11", "Transport", description="may bus")
    add_expense(alex, "2024-06-01", "Food", description="june food")
    add_expense(alex, "2023-12-31", "Food", description="dec food")
    auth(alex)

    by_cat = client.get("/api/expenses", params={"category": "Food"}).json()
    assert {e["description"] for e in by_cat} == {"may food", "june food", "dec food"}

    by_month = client.get("/api/expenses", params={"month": "2024-05"}).json()
    assert {e["description"] for e in by_month} == {"may food", "may bus"}

    both = client.get(
        "/api/expenses", params={"category": "Food", "month": "2024-05"}
    ).json()
    assert [e["description"] for e in both] == ["may food"]

    dec = client.get("/api/expenses", params={"month": "2023-12"}).json()
    assert [e["description"] for e in dec] == ["dec food"]


def test_US4_requires_authentication(client):
    assert client.get("/api/expenses").status_code == 401


def test_US4_rejects_invalid_filters(client, make_user, auth):
    auth(make_user())
    assert client.get("/api/expenses", params={"month": "2024-13"}).status_code == 422
    assert client.get("/api/expenses", params={"category": "Nope"}).status_code == 422


def test_US4_categories_endpoint(client):
    res = client.get("/api/categories")
    assert res.status_code == 200
    assert "Food" in res.json()

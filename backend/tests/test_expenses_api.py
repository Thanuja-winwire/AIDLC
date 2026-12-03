from app.models import Expense

VALID = {"amount": "12.50", "category": "Food", "date": "2024-05-01", "note": "Lunch"}


def _post(client, cookies, **overrides):
    body = {**VALID, **overrides}
    body = {k: v for k, v in body.items() if v is not None}
    return client.post("/api/expenses", json=body, cookies=cookies)


def test_us2_ac1_expense_saved_under_logged_in_user_and_listed(
    client, make_user, auth_cookie, db
):
    user = make_user()
    cookies = auth_cookie(user)

    res = _post(client, cookies)
    assert res.status_code == 201
    data = res.json()
    assert data["category"] == "Food"
    assert float(data["amount"]) == 12.5

    stored = db.query(Expense).all()
    assert len(stored) == 1 and stored[0].user_id == user.id

    listed = client.get("/api/expenses", cookies=cookies).json()
    assert [e["id"] for e in listed] == [data["id"]]


def test_us2_ac1_list_only_shows_own_expenses(client, make_user, auth_cookie):
    a, b = make_user("a@example.com"), make_user("b@example.com")
    _post(client, auth_cookie(a))
    assert client.get("/api/expenses", cookies=auth_cookie(b)).json() == []


def test_us2_ac2_amount_zero_or_negative_rejected(client, make_user, auth_cookie):
    cookies = auth_cookie(make_user())
    for bad in ["0", "-5", "0.00"]:
        assert _post(client, cookies, amount=bad).status_code == 422
    assert client.get("/api/expenses", cookies=cookies).json() == []


def test_us2_ac3_missing_date_rejected(client, make_user, auth_cookie):
    cookies = auth_cookie(make_user())
    res = _post(client, cookies, date=None)
    assert res.status_code == 422


def test_us2_ac4_category_must_be_one_of_seven(client, make_user, auth_cookie):
    cookies = auth_cookie(make_user())
    cats = client.get("/api/categories", cookies=cookies)
    assert cats.status_code == 200
    names = cats.json()
    assert len(names) == 7
    for name in names:
        assert _post(client, cookies, category=name).status_code == 201
    assert _post(client, cookies, category="Gambling").status_code == 422


def test_requires_authentication(client):
    assert client.post("/api/expenses", json=VALID).status_code == 401
    assert client.get("/api/expenses").status_code == 401

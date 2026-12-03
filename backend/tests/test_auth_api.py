REG = {
    "name": "Asha",
    "email": "Asha@Example.com",
    "phone": "555",
    "address": "1 Main St",
    "password": "Secret123!",
}


def _register(client, **over):
    return client.post("/api/auth/register", json={**REG, **over})


def test_US14_AC1_register_creates_customer_and_can_log_in(client):
    r = _register(client)
    assert r.status_code == 201
    body = r.json()
    assert body["role"] == "customer"
    assert body["email"] == "asha@example.com"
    assert "password" not in body and "password_hash" not in body

    login = client.post(
        "/api/auth/login", json={"email": "asha@example.com", "password": REG["password"]}
    )
    assert login.status_code == 200
    assert login.json()["user"]["role"] == "customer"
    token = login.json()["access_token"]
    me = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me.status_code == 200 and me.json()["name"] == "Asha"


def test_US14_AC1_duplicate_email_and_weak_password_rejected(client):
    assert _register(client).status_code == 201
    assert _register(client).status_code == 409
    assert _register(client, email="b@example.com", password="short").status_code == 422


def test_US14_AC2_wrong_password_and_unknown_user_rejected(client):
    _register(client)
    bad = client.post("/api/auth/login", json={"email": "asha@example.com", "password": "nope-nope"})
    assert bad.status_code == 401
    unknown = client.post("/api/auth/login", json={"email": "who@example.com", "password": "x"})
    assert unknown.status_code == 401
    assert client.get("/api/auth/me").status_code == 401


def _customer_headers(client):
    _register(client)
    token = client.post(
        "/api/auth/login", json={"email": "asha@example.com", "password": REG["password"]}
    ).json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def test_US14_AC3_customer_can_view_and_edit_own_profile(client):
    h = _customer_headers(client)
    got = client.get("/api/customers/me", headers=h)
    assert got.status_code == 200
    assert got.json()["address"] == "1 Main St"

    upd = client.patch(
        "/api/customers/me", json={"phone": "999", "address": "2 Side Rd"}, headers=h
    )
    assert upd.status_code == 200
    assert upd.json()["phone"] == "999"
    assert client.get("/api/customers/me", headers=h).json()["address"] == "2 Side Rd"


def test_US14_AC3_profile_requires_customer_role(client, staff_headers):
    assert client.get("/api/customers/me").status_code == 401
    assert client.get("/api/customers/me", headers=staff_headers).status_code == 403

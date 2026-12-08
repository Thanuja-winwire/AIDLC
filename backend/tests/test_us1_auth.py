VALID = {"name": "Ada Lovelace", "email": "ada@example.com", "password": "s3cretpass"}


def _register(client, **overrides):
    return client.post("/api/auth/register", json={**VALID, **overrides})


def test_us1_ac1_register_creates_customer_account(client):
    res = _register(client, role="admin")  # role in payload must be ignored
    assert res.status_code == 201
    body = res.json()
    assert body["email"] == "ada@example.com"
    assert body["role"] == "customer"
    assert "password" not in body and "password_hash" not in body


def test_us1_ac1_duplicate_email_conflicts(client):
    assert _register(client).status_code == 201
    res = _register(client, email="ADA@example.com")
    assert res.status_code == 409


def test_us1_ac1_rejects_short_password(client):
    assert _register(client, password="short").status_code == 422


def test_us1_ac2_login_returns_token_and_user(client):
    _register(client)
    res = client.post("/api/auth/login", json={"email": "ada@example.com", "password": VALID["password"]})
    assert res.status_code == 200
    body = res.json()
    assert body["access_token"]
    assert body["user"]["role"] == "customer"


def test_us1_ac2_me_returns_signed_in_user(client):
    _register(client)
    token = client.post(
        "/api/auth/login", json={"email": VALID["email"], "password": VALID["password"]}
    ).json()["access_token"]
    res = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert res.status_code == 200
    assert res.json()["name"] == "Ada Lovelace"


def test_us1_ac3_wrong_credentials_rejected(client):
    _register(client)
    wrong_pw = client.post("/api/auth/login", json={"email": VALID["email"], "password": "nope-nope"})
    unknown = client.post("/api/auth/login", json={"email": "who@example.com", "password": "nope-nope"})
    assert wrong_pw.status_code == 401
    assert unknown.status_code == 401
    assert wrong_pw.json()["detail"] == unknown.json()["detail"]


def test_us1_ac3_me_requires_valid_token(client):
    assert client.get("/api/auth/me").status_code == 401
    assert client.get("/api/auth/me", headers={"Authorization": "Bearer garbage"}).status_code == 401

def test_US1_AC1_register_creates_student_only(client, db):
    r = client.post(
        "/api/auth/register",
        json={"name": "Ann", "email": "Ann@Example.com", "password": "password123", "role": "admin"},
    )
    assert r.status_code == 201
    body = r.json()
    assert body["role"] == "student"
    assert body["email"] == "ann@example.com"
    assert "password_hash" not in body and "password" not in body

    dup = client.post(
        "/api/auth/register", json={"name": "Ann2", "email": "ann@example.com", "password": "password123"}
    )
    assert dup.status_code == 409

    short = client.post("/api/auth/register", json={"name": "B", "email": "b@example.com", "password": "short"})
    assert short.status_code == 422


def test_US1_AC2_login_returns_token_and_role(client, make, login):
    make("inst@example.com", "instructor")
    r = client.post("/api/auth/login", json={"email": "INST@example.com", "password": "password123"})
    assert r.status_code == 200
    data = r.json()
    assert data["token_type"] == "bearer" and data["access_token"]
    assert data["user"]["role"] == "instructor"
    assert "password_hash" not in data["user"]

    me = client.get("/api/auth/me", headers=login("inst@example.com"))
    assert me.status_code == 200 and me.json()["email"] == "inst@example.com"

    bad = client.post("/api/auth/login", json={"email": "inst@example.com", "password": "wrongpass1"})
    unknown = client.post("/api/auth/login", json={"email": "nobody@example.com", "password": "password123"})
    assert bad.status_code == 401 and unknown.status_code == 401
    assert bad.json()["detail"] == unknown.json()["detail"]


def test_US1_AC2_inactive_account_cannot_login(client, make):
    make("off@example.com", "student", active=False)
    r = client.post("/api/auth/login", json={"email": "off@example.com", "password": "password123"})
    assert r.status_code == 403


def test_US1_AC3_protected_endpoints_enforce_auth_and_role(client, make, login):
    make("stu@example.com", "student")
    make("adm@example.com", "admin")
    payload = {"name": "New Inst", "email": "ni@example.com", "password": "password123", "role": "instructor"}

    assert client.get("/api/auth/me").status_code == 401
    assert client.get("/api/auth/me", headers={"Authorization": "Bearer junk"}).status_code == 401
    assert client.post("/api/users", json=payload).status_code == 401
    assert client.post("/api/users", json=payload, headers=login("stu@example.com")).status_code == 403


def test_US1_AC4_admin_creates_instructor_and_admin_accounts(client, make, login):
    make("adm@example.com", "admin")
    h = login("adm@example.com")
    r = client.post(
        "/api/users",
        json={"name": "Inst", "email": "inst2@example.com", "password": "password123", "role": "instructor"},
        headers=h,
    )
    assert r.status_code == 201
    assert r.json()["role"] == "instructor" and "password_hash" not in r.json()

    r2 = client.post(
        "/api/users",
        json={"name": "Adm2", "email": "adm2@example.com", "password": "password123", "role": "admin"},
        headers=h,
    )
    assert r2.status_code == 201 and r2.json()["role"] == "admin"

    dup = client.post(
        "/api/users",
        json={"name": "Inst", "email": "inst2@example.com", "password": "password123", "role": "instructor"},
        headers=h,
    )
    assert dup.status_code == 409
    assert client.post("/api/auth/login", json={"email": "inst2@example.com", "password": "password123"}).status_code == 200


def test_US1_AC3_role_reread_from_database(client, make, db, login):
    user = make("adm@example.com", "admin")
    h = login("adm@example.com")
    user.role = "student"
    db.commit()
    r = client.post(
        "/api/users",
        json={"name": "X", "email": "x@example.com", "password": "password123", "role": "admin"},
        headers=h,
    )
    assert r.status_code == 403

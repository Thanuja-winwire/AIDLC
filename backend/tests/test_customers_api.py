"""US-6 Register and manage customers (FR-2)."""


def _create(client, headers, **body):
    body.setdefault("name", "Asha Rao")
    return client.post("/api/customers", json=body, headers=headers)


def test_US6_AC1_register_customer_appears_in_list(client, staff_headers):
    res = _create(client, staff_headers, name="Asha Rao", phone="9876543210",
                  email="asha@example.com", address="12 Park St")
    assert res.status_code == 201
    created = res.json()
    assert created["id"] and created["name"] == "Asha Rao"

    listing = client.get("/api/customers", headers=staff_headers).json()
    assert [c["id"] for c in listing] == [created["id"]]


def test_US6_AC2_duplicate_email_returns_409(client, staff_headers):
    assert _create(client, staff_headers, email="dup@example.com").status_code == 201
    res = _create(client, staff_headers, name="Other", email="DUP@example.com")
    assert res.status_code == 409
    assert res.json()["detail"] == "A customer with this email already exists"


def test_US6_AC3_search_by_name_phone_and_email(client, staff_headers):
    _create(client, staff_headers, name="Asha Rao", phone="9876543210", email="asha@example.com")
    _create(client, staff_headers, name="Bilal Khan", phone="5551112222", email="bilal@mail.com")

    def names(q):
        res = client.get("/api/customers", params={"q": q}, headers=staff_headers)
        assert res.status_code == 200
        return [c["name"] for c in res.json()]

    assert names("asha") == ["Asha Rao"]
    assert names("ASHA") == ["Asha Rao"]
    assert names("987") == ["Asha Rao"]
    assert names("bilal@mail") == ["Bilal Khan"]
    assert names("zzz") == []


def test_list_sorted_by_name_and_empty_search_returns_all(client, staff_headers):
    _create(client, staff_headers, name="Zed")
    _create(client, staff_headers, name="Amy")
    res = client.get("/api/customers", params={"q": "  "}, headers=staff_headers)
    assert [c["name"] for c in res.json()] == ["Amy", "Zed"]


def test_get_customer_and_404(client, staff_headers):
    cid = _create(client, staff_headers).json()["id"]
    assert client.get(f"/api/customers/{cid}", headers=staff_headers).json()["id"] == cid
    assert client.get("/api/customers/9999", headers=staff_headers).status_code == 404


def test_edit_customer_updates_fields(client, staff_headers):
    cid = _create(client, staff_headers, phone="111").json()["id"]
    res = client.patch(f"/api/customers/{cid}", json={"phone": "222", "address": "New St"},
                       headers=staff_headers)
    assert res.status_code == 200
    assert res.json()["phone"] == "222" and res.json()["address"] == "New St"
    assert res.json()["name"] == "Asha Rao"


def test_edit_email_clash_returns_409_but_own_email_ok(client, staff_headers):
    _create(client, staff_headers, name="A", email="a@example.com")
    bid = _create(client, staff_headers, name="B", email="b@example.com").json()["id"]
    clash = client.patch(f"/api/customers/{bid}", json={"email": "a@example.com"},
                         headers=staff_headers)
    assert clash.status_code == 409
    same = client.patch(f"/api/customers/{bid}", json={"email": "b@example.com"},
                        headers=staff_headers)
    assert same.status_code == 200


def test_edit_missing_customer_404(client, staff_headers):
    res = client.patch("/api/customers/9999", json={"phone": "1"}, headers=staff_headers)
    assert res.status_code == 404


def test_name_required_and_bad_email_rejected(client, staff_headers):
    assert client.post("/api/customers", json={"phone": "1"}, headers=staff_headers).status_code == 422
    res = client.post("/api/customers", json={"name": "X", "email": "not-an-email"},
                      headers=staff_headers)
    assert res.status_code == 422


def test_admin_allowed(client, admin_headers):
    assert client.get("/api/customers", headers=admin_headers).status_code == 200


def test_customer_role_forbidden_and_anonymous_unauthorized(client, customer_headers):
    assert client.get("/api/customers", headers=customer_headers).status_code == 403
    assert client.post("/api/customers", json={"name": "X"},
                       headers=customer_headers).status_code == 403
    assert client.get("/api/customers").status_code == 401

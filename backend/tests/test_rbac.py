import pytest

from app.core.security import create_access_token

AREAS = ("learner", "instructor", "admin")


def _auth(user, **kwargs):
    token = create_access_token(user.id, user.role, **kwargs)
    return {"Authorization": f"Bearer {token}"}


@pytest.mark.parametrize("area", AREAS)
def test_US2_AC1_no_token_returns_401(client, area):
    assert client.get(f"/probe/{area}").status_code == 401


@pytest.mark.parametrize("area", AREAS)
def test_US2_AC1_invalid_token_returns_401(client, users, area):
    response = client.get(
        f"/probe/{area}", headers={"Authorization": "Bearer not-a-real-token"}
    )
    assert response.status_code == 401


@pytest.mark.parametrize("area", AREAS)
def test_US2_AC1_expired_token_returns_401(client, users, area):
    headers = _auth(users[area], expires_minutes=-5)
    assert client.get(f"/probe/{area}", headers=headers).status_code == 401


def test_US2_AC1_token_for_unknown_user_returns_401(client, users):
    token = create_access_token(9999, "admin")
    response = client.get(
        "/probe/admin", headers={"Authorization": f"Bearer {token}"}
    )
    assert response.status_code == 401


@pytest.mark.parametrize("role", AREAS)
@pytest.mark.parametrize("area", AREAS)
def test_US2_AC1_role_matrix(client, users, role, area):
    response = client.get(f"/probe/{area}", headers=_auth(users[role]))
    if role == area:
        assert response.status_code == 200
        assert response.json() == {"role": role}
    else:
        assert response.status_code == 403


def test_US2_AC1_inactive_user_returns_401(client, users, db_session):
    users["learner"].is_active = False
    db_session.commit()
    response = client.get("/probe/learner", headers=_auth(users["learner"]))
    assert response.status_code == 401

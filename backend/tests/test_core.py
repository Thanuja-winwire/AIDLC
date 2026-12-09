from app.core import config, database
from app.core.errors import AppError, conflict, forbidden, not_found, unauthorized
from app.core.security import (
    create_access_token,
    decode_access_token,
    hash_password,
    verify_password,
)


def test_us4_ac1_health_endpoint_boots_app(client):
    r = client.get("/api/health")
    assert r.status_code == 200
    assert r.json() == {"status": "ok"}


def test_us4_ac1_password_hash_and_token_round_trip():
    h = hash_password("secret123")
    assert verify_password("secret123", h)
    assert not verify_password("wrong", h)
    assert not verify_password("x", "not-a-hash")
    token = create_access_token(7, "learner")
    payload = decode_access_token(token)
    assert payload["sub"] == "7" and payload["role"] == "learner"
    assert decode_access_token("garbage") is None


def test_us4_ac1_invalid_tokens_are_rejected(client, make_user, auth):
    assert client.get("/api/enrollments/me", headers={"Authorization": "Token x"}).status_code == 401
    assert client.get("/api/enrollments/me", headers={"Authorization": "Bearer junk"}).status_code == 401
    inactive = make_user("learner", is_active=False)
    assert client.get("/api/enrollments/me", headers=auth(inactive)).status_code == 401
    ghost = {"Authorization": f"Bearer {create_access_token(99999, 'learner')}"}
    assert client.get("/api/enrollments/me", headers=ghost).status_code == 401


def test_us4_ac1_error_helpers_carry_status_codes():
    cases = [(not_found(), 404), (conflict("x"), 409), (forbidden(), 403), (unauthorized(), 401)]
    for err, code in cases:
        assert isinstance(err, AppError) and err.status_code == code


def test_us4_ac1_settings_and_db_session_provider():
    assert config.settings.ALGORITHM == "HS256"
    gen = database.get_db()
    session = next(gen)
    assert session is not None
    gen.close()


def test_us4_ac1_models_relationships(db_session, make_course):
    course = make_course(lessons=2)
    assert [lesson.position for lesson in course.lessons] == [0, 1]

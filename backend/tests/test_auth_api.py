from datetime import timedelta

from app.models import PasswordResetToken, User, utcnow
from app.security import hash_token, verify_password


def test_US2_AC1_forgot_password_sends_single_use_link_for_known_email(client, user, sent_emails, db):
    res = client.post("/api/auth/forgot-password", json={"email": "alex@example.com"})
    assert res.status_code == 200
    assert len(sent_emails) == 1
    to, token = sent_emails[0]
    assert to == "alex@example.com"
    record = db.query(PasswordResetToken).one()
    # only the hash is stored, never the raw token
    assert record.token_hash == hash_token(token)
    assert record.token_hash != token
    assert record.used is False
    remaining = record.expires_at.replace(tzinfo=None) - utcnow().replace(tzinfo=None)
    assert timedelta(minutes=59) < remaining <= timedelta(minutes=60)


def test_US2_AC2_unknown_email_gets_same_neutral_response(client, user, sent_emails, db):
    known = client.post("/api/auth/forgot-password", json={"email": "alex@example.com"})
    unknown = client.post("/api/auth/forgot-password", json={"email": "nobody@example.com"})
    assert unknown.status_code == known.status_code == 200
    assert unknown.json() == known.json()
    assert len(sent_emails) == 1  # nothing sent for the unknown address
    assert db.query(PasswordResetToken).count() == 1


def test_US2_AC3_valid_token_sets_new_password_and_is_single_use(client, user, sent_emails, db):
    client.post("/api/auth/forgot-password", json={"email": "alex@example.com"})
    token = sent_emails[0][1]

    res = client.post("/api/auth/reset-password", json={"token": token, "new_password": "NewPassword1"})
    assert res.status_code == 200

    db.expire_all()
    stored = db.query(User).filter_by(email="alex@example.com").one().password_hash
    assert verify_password("NewPassword1", stored)
    assert not verify_password("OldPassword1", stored)

    again = client.post("/api/auth/reset-password", json={"token": token, "new_password": "Another1234"})
    assert again.status_code == 400


def test_US2_AC4_expired_token_is_rejected_with_clear_message(client, user, sent_emails, db):
    client.post("/api/auth/forgot-password", json={"email": "alex@example.com"})
    token = sent_emails[0][1]
    record = db.query(PasswordResetToken).one()
    record.expires_at = utcnow() - timedelta(minutes=1)
    db.commit()

    res = client.post("/api/auth/reset-password", json={"token": token, "new_password": "NewPassword1"})
    assert res.status_code == 400
    assert "expired" in res.json()["detail"].lower()

    db.expire_all()
    stored = db.query(User).filter_by(email="alex@example.com").one().password_hash
    assert verify_password("OldPassword1", stored)


def test_US2_AC4_unknown_token_and_short_password_are_rejected(client, user):
    bad = client.post("/api/auth/reset-password", json={"token": "nope", "new_password": "NewPassword1"})
    assert bad.status_code == 400
    assert "invalid" in bad.json()["detail"].lower()

    short = client.post("/api/auth/reset-password", json={"token": "nope", "new_password": "short"})
    assert short.status_code == 422

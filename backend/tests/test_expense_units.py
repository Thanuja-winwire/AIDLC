from datetime import date
from decimal import Decimal

import pytest
from pydantic import ValidationError

from app.database import SessionLocal
from app.models import Expense, User
from app.routers import expenses as expenses_router
from app.schemas import ExpenseCreate
from app.security import hash_password
from app.services import expense_service

VALID = {"amount": "12.50", "date": "2024-06-02", "category": "Housing", "note": "x"}


def _user(email: str) -> int:
    db = SessionLocal()
    try:
        u = User(email=email, password_hash=hash_password("password123"))
        db.add(u)
        db.commit()
        return u.id
    finally:
        db.close()


def _expense(user_id: int) -> int:
    db = SessionLocal()
    try:
        e = Expense(user_id=user_id, amount=Decimal("10.00"), date=date(2024, 5, 1),
                    category="Food", note="old")
        db.add(e)
        db.commit()
        return e.id
    finally:
        db.close()


def test_us3_ac3_schema_accepts_valid_and_rejects_invalid():
    assert ExpenseCreate(**VALID).category == "Housing"
    for bad in (
        {**VALID, "amount": "0"},
        {**VALID, "amount": "1.234"},
        {**VALID, "date": "nope"},
        {**VALID, "category": "Nope"},
        {**VALID, "note": "x" * 501},
    ):
        with pytest.raises(ValidationError):
            ExpenseCreate(**bad)


def test_us3_ac1_service_update_changes_fields_in_cents():
    uid = _user("a@example.com")
    eid = _expense(uid)
    db = SessionLocal()
    try:
        updated = expense_service.update_expense(db, uid, eid, ExpenseCreate(**VALID))
        assert updated.amount == Decimal("12.50")
        assert updated.category == "Housing"
        assert updated.date == date(2024, 6, 2)
        assert updated.note == "x"
    finally:
        db.close()


def test_us3_ac3_service_is_scoped_to_owner():
    owner = _user("a@example.com")
    other = _user("b@example.com")
    eid = _expense(owner)
    db = SessionLocal()
    try:
        assert expense_service.update_expense(db, other, eid, ExpenseCreate(**VALID)) is None
        assert expense_service.delete_expense(db, other, eid) is False
        assert expense_service.get_owned(db, owner, eid) is not None
    finally:
        db.close()


def test_us3_ac2_service_delete_removes_row():
    uid = _user("a@example.com")
    eid = _expense(uid)
    db = SessionLocal()
    try:
        assert expense_service.delete_expense(db, uid, eid) is True
        assert expense_service.get_owned(db, uid, eid) is None
    finally:
        db.close()


def test_us3_ac4_router_registers_edit_and_delete_routes():
    paths = {(m, r.path) for r in expenses_router.router.routes for m in r.methods}
    assert ("PUT", "/api/expenses/{expense_id}") in paths
    assert ("DELETE", "/api/expenses/{expense_id}") in paths

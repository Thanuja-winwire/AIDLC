from datetime import date
from typing import Optional

from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.models import TimeSlot


def _bad(detail: str) -> HTTPException:
    return HTTPException(status_code=400, detail=detail)


def _parse_date(value: Optional[str], label: str) -> date:
    try:
        return date.fromisoformat(value or "")
    except (ValueError, TypeError):
        raise _bad(f"{label} date must be a valid date (YYYY-MM-DD)")


def _check_slot(db: Session, slot_id: int, label: str) -> None:
    slot = db.get(TimeSlot, slot_id)
    if slot is None or not slot.is_active:
        raise _bad(f"{label} slot is not available")


def validate_schedule(
    db: Session,
    pickup_date: str,
    pickup_slot_id: int,
    delivery_date: str,
    delivery_slot_id: int,
    today: Optional[date] = None,
) -> None:
    """Raise 400 if the pickup/delivery schedule breaks the rules."""
    today = today or date.today()
    pickup = _parse_date(pickup_date, "Pickup")
    delivery = _parse_date(delivery_date, "Delivery")
    if pickup < today:
        raise _bad("Pickup date cannot be in the past")
    if delivery < today:
        raise _bad("Delivery date cannot be in the past")
    if delivery < pickup:
        raise _bad("Delivery date cannot be before pickup date")
    _check_slot(db, pickup_slot_id, "Pickup")
    _check_slot(db, delivery_slot_id, "Delivery")

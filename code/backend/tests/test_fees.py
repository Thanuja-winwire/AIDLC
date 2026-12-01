from datetime import datetime, timedelta
from decimal import Decimal

import pytest

from app.services.fees import billable_hours, calculate_fee

T0 = datetime(2025, 1, 1, 8, 0)
CAR = (Decimal("3.00"), Decimal("2.00"), Decimal("20.00"))


def fee(minutes: int, rates=CAR) -> Decimal:
    return calculate_fee(*rates, T0, T0 + timedelta(minutes=minutes))


def test_minimum_one_hour():
    assert billable_hours(T0, T0 + timedelta(minutes=1)) == 1
    assert fee(1) == Decimal("3.00")


def test_exact_hour_not_rounded_up():
    assert fee(60) == Decimal("3.00")


def test_rounds_up_to_next_hour():
    assert fee(61) == Decimal("5.00")
    assert fee(180) == Decimal("7.00")


def test_daily_max_applies():
    assert fee(60 * 12) == Decimal("20.00")  # 3 + 11*2 = 25 -> capped


def test_multiple_days():
    assert fee(60 * 24) == Decimal("20.00")
    assert fee(60 * 25) == Decimal("23.00")  # 20 + first hour 3
    assert fee(60 * 48) == Decimal("40.00")


def test_exit_before_entry_rejected():
    with pytest.raises(ValueError):
        calculate_fee(*CAR, T0, T0)

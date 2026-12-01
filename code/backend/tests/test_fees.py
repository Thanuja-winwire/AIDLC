from datetime import datetime, timedelta
from decimal import Decimal
from types import SimpleNamespace

import pytest

from app.services.fees import calculate_fee

T = SimpleNamespace(first_hour_rate=Decimal("5"), additional_hour_rate=Decimal("3"), daily_max=Decimal("20"))
START = datetime(2025, 1, 1, 8, 0)


def fee(minutes):
    return calculate_fee(T, START, START + timedelta(minutes=minutes))


@pytest.mark.parametrize("minutes,expected", [
    (0, "5.00"), (30, "5.00"), (60, "5.00"), (61, "8.00"), (300, "17.00"),
    (360, "20.00"), (420, "20.00"), (24 * 60, "20.00"), (25 * 60, "25.00"), (49 * 60, "45.00"),
])
def test_tiered_fee(minutes, expected):
    assert fee(minutes) == Decimal(expected)


def test_negative_duration_rejected():
    with pytest.raises(ValueError):
        calculate_fee(T, START, START - timedelta(minutes=1))

from datetime import datetime
from decimal import ROUND_HALF_UP, Decimal
from math import ceil

CENT = Decimal("0.01")


def _period_fee(tariff, hours: int) -> Decimal:
    if hours <= 0:
        return Decimal("0")
    raw = Decimal(tariff.first_hour_rate) + (hours - 1) * Decimal(tariff.additional_hour_rate)
    return min(raw, Decimal(tariff.daily_max))


def calculate_fee(tariff, entry: datetime, exit_: datetime) -> Decimal:
    """Tiered fee (BR-23): round up to full hours (min 1), daily max per 24h period."""
    seconds = (exit_ - entry).total_seconds()
    if seconds < 0:
        raise ValueError("exit before entry")
    hours = max(1, ceil(seconds / 3600))
    full_days, rem_hours = divmod(hours, 24)
    fee = full_days * Decimal(tariff.daily_max) + _period_fee(tariff, rem_hours)
    return fee.quantize(CENT, rounding=ROUND_HALF_UP)

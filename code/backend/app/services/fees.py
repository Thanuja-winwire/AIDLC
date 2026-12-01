"""Pure fee calculation (business-logic-model section 6, BR-23)."""
import math
from datetime import datetime
from decimal import ROUND_HALF_UP, Decimal

CENT = Decimal("0.01")


def billable_hours(entry: datetime, exit_: datetime) -> int:
    """Duration rounded up to the next full hour, minimum 1 hour."""
    seconds = (exit_ - entry).total_seconds()
    return max(1, math.ceil(seconds / 3600))


def _period_fee(hours: int, first: Decimal, additional: Decimal, daily_max: Decimal) -> Decimal:
    if hours <= 0:
        return Decimal("0")
    return min(first + (hours - 1) * additional, daily_max)


def calculate_fee(
    first_hour_rate: Decimal,
    additional_hour_rate: Decimal,
    daily_max: Decimal,
    entry: datetime,
    exit_: datetime,
) -> Decimal:
    if exit_ <= entry:
        raise ValueError("exit_time must be after entry_time")
    first = Decimal(first_hour_rate)
    additional = Decimal(additional_hour_rate)
    cap = Decimal(daily_max)
    hours = billable_hours(entry, exit_)
    full_days, rem = divmod(hours, 24)
    fee = full_days * cap + _period_fee(rem, first, additional, cap)
    return fee.quantize(CENT, rounding=ROUND_HALF_UP)

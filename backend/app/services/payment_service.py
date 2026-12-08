from decimal import Decimal

from app.models.order import Order


def payment_state(order: Order) -> tuple[Decimal, str]:
    """Return (amount_paid, state). BR-26: Paid when amount_paid >= total."""
    paid = sum((p.amount for p in order.payments), Decimal("0"))
    if paid <= 0:
        return paid, "Unpaid"
    if paid >= order.total:
        return paid, "Paid"
    return paid, "Partial"


def list_payments(order: Order) -> dict:
    paid, state = payment_state(order)
    return {
        "total": order.total,
        "amount_paid": paid,
        "balance": max(order.total - paid, Decimal("0")),
        "state": state,
        "payments": list(order.payments),
    }

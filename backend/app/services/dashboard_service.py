from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.feedback import Feedback
from app.models.order import ORDER_STATUSES, Order
from app.models.payment import Payment
from app.schemas.dashboard import DashboardSummary


def get_summary(db: Session) -> DashboardSummary:
    counts = {status: 0 for status in ORDER_STATUSES}
    for status, count in db.query(Order.status, func.count(Order.id)).group_by(Order.status):
        counts[status] = count

    # Revenue is the plain sum of all payments (including overpayments and
    # payments on cancelled orders).
    revenue = db.query(func.coalesce(func.sum(Payment.amount), 0)).scalar()
    avg_rating, feedback_count = db.query(
        func.avg(Feedback.rating), func.count(Feedback.id)
    ).one()

    return DashboardSummary(
        order_counts=counts,
        total_orders=sum(counts.values()),
        revenue=round(float(revenue), 2),
        average_rating=round(float(avg_rating), 2) if avg_rating is not None else None,
        feedback_count=feedback_count,
    )

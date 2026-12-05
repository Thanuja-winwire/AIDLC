from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.errors import forbidden, invalid_state, not_found
from app.models.entities import Contract, Milestone, Payment, Project, User
from app.services.payment_service import payment_out


def list_users(db: Session, role: str | None = None, status: str | None = None) -> list[User]:
    stmt = select(User).order_by(User.id)
    if role:
        stmt = stmt.where(User.role == role)
    if status == "active":
        stmt = stmt.where(User.is_active.is_(True))
    elif status == "suspended":
        stmt = stmt.where(User.is_active.is_(False))
    return list(db.scalars(stmt))


def set_user_active(db: Session, admin: User, user_id: int, active: bool) -> User:
    target = db.get(User, user_id)
    if not target:
        raise not_found("User")
    if not active:
        if target.id == admin.id:
            raise forbidden("You cannot suspend yourself")
        if target.role == "admin":
            raise forbidden("Admin accounts cannot be suspended")
    target.is_active = active
    db.commit()
    return target


def overview(db: Session) -> dict:
    users_by_role = {r: c for r, c in db.execute(select(User.role, func.count()).group_by(User.role))}
    payments = list(db.scalars(select(Payment).order_by(Payment.id.desc())))
    total_paid = sum((p.amount for p in payments if p.status == "paid"), start=0)
    return {
        "users": {"client": users_by_role.get("client", 0), "freelancer": users_by_role.get("freelancer", 0), "admin": users_by_role.get("admin", 0)},
        "projects": db.scalar(select(func.count()).select_from(Project)) or 0,
        "contracts": db.scalar(select(func.count()).select_from(Contract)) or 0,
        "active_contracts": db.scalar(select(func.count()).select_from(Contract).where(Contract.status == "active")) or 0,
        "total_paid": float(total_paid),
        "payments": [payment_out(db, p) for p in payments],
    }


__all__ = ["list_users", "set_user_active", "overview", "invalid_state", "Milestone"]

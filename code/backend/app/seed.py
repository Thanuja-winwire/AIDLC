from sqlalchemy.orm import Session

from app.config import settings
from app.models import PipelineStage, User
from app.security import hash_password

DEFAULT_STAGES = [
    ("New", False, False),
    ("Contacted", False, False),
    ("Qualified", False, False),
    ("Proposal", False, False),
    ("Negotiation", False, False),
    ("Won", True, False),
    ("Lost", False, True),
]


def seed_stages(db: Session) -> None:
    if db.query(PipelineStage).count() > 0:
        return
    for position, (name, is_won, is_lost) in enumerate(DEFAULT_STAGES):
        db.add(PipelineStage(name=name, position=position, is_won=is_won, is_lost=is_lost))
    db.commit()


def seed_admin(db: Session) -> None:
    if db.query(User).count() > 0:
        return
    db.add(
        User(
            name=settings.admin_name,
            email=settings.admin_email.lower(),
            password_hash=hash_password(settings.admin_password),
            role="admin",
            is_active=True,
        )
    )
    db.commit()


def run_seed(db: Session) -> None:
    seed_stages(db)
    seed_admin(db)

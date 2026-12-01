import json

from sqlalchemy.orm import Session

from ..models import AuditLog

_SENSITIVE = {"password", "password_hash", "token", "access_token", "secret"}


def _clean(details: dict | None) -> dict:
    return {k: v for k, v in (details or {}).items() if k.lower() not in _SENSITIVE}


def log_audit(
    db: Session,
    actor_id: int | None,
    action: str,
    entity_type: str,
    entity_id: int | None,
    details: dict | None = None,
) -> None:
    """Append an audit entry to the current transaction (caller commits). BR-30."""
    db.add(
        AuditLog(
            actor_id=actor_id,
            action=action,
            entity_type=entity_type,
            entity_id=entity_id,
            details=json.dumps(_clean(details), default=str),
        )
    )

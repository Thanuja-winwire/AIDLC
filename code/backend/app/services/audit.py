import json
from typing import Optional

from sqlalchemy.orm import Session

from ..models import AuditLog

_SECRET_KEYS = ("password", "token", "secret", "hash")


def _clean(value):
    if isinstance(value, dict):
        return {k: ("***" if any(s in k.lower() for s in _SECRET_KEYS) else _clean(v)) for k, v in value.items()}
    if isinstance(value, (list, tuple)):
        return [_clean(v) for v in value]
    return value if isinstance(value, (str, int, float, bool)) or value is None else str(value)


def log(db: Session, actor_id: Optional[int], action: str, entity_type: str,
        entity_id: Optional[int] = None, details: Optional[dict] = None) -> None:
    """Append an audit entry (BR-30). Caller commits, so it is atomic with the change."""
    db.add(AuditLog(actor_id=actor_id, action=action, entity_type=entity_type, entity_id=entity_id,
                    details=json.dumps(_clean(details or {}))))

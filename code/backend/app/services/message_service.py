from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.errors import forbidden, validation_error
from app.models.entities import Message, User
from app.services.access import contract_for_user, require_active


def message_out(db: Session, m: Message) -> dict:
    sender = db.get(User, m.sender_id)
    return {
        "id": m.id,
        "contract_id": m.contract_id,
        "sender_id": m.sender_id,
        "sender_name": sender.full_name if sender else None,
        "sender_role": sender.role if sender else None,
        "body": m.body,
        "created_at": m.created_at,
    }


def post_message(db: Session, user: User, contract_id: int, body: str) -> Message:
    if user.role == "admin":
        raise forbidden("Admins cannot post messages")
    contract = contract_for_user(db, user, contract_id)
    require_active(contract)
    body = (body or "").strip()
    if not body:
        raise validation_error("message cannot be blank")
    m = Message(contract_id=contract.id, sender_id=user.id, body=body)
    db.add(m)
    db.commit()
    return m


def list_messages(db: Session, user: User, contract_id: int) -> list[Message]:
    contract = contract_for_user(db, user, contract_id)
    return list(db.scalars(select(Message).where(Message.contract_id == contract.id).order_by(Message.id)))

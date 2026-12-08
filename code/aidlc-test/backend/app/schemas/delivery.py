from typing import Literal

from pydantic import BaseModel

TaskKind = Literal["pickup", "delivery"]


class AssignmentIn(BaseModel):
    partner_id: int


class AssignmentOut(BaseModel):
    id: int
    order_id: int
    kind: TaskKind
    partner_id: int | None
    partner_name: str | None
    is_completed: bool

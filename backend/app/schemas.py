from typing import Optional

from pydantic import BaseModel, ConfigDict


class AssignRequest(BaseModel):
    partner_id: int


class TaskOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    order_id: int
    type: str
    status: str
    partner_id: Optional[int] = None


class PartnerOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str

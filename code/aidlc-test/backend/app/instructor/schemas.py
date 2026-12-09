from datetime import datetime

from pydantic import BaseModel


class RosterEntry(BaseModel):
    user_id: int
    full_name: str
    email: str
    percent_complete: int
    best_score: int | None
    certificate_issued: bool
    enrolled_at: datetime

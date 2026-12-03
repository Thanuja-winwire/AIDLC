from datetime import date

from pydantic import BaseModel, ConfigDict


class ExpenseOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    amount: float
    category: str
    description: str
    date: date

from typing import Optional

from pydantic import BaseModel


class BookOut(BaseModel):
    id: int
    title: str
    author: str
    genre: str
    publication_date: str
    borrowed: bool
    availability: str
    borrower_name: Optional[str] = None
    due_date: Optional[str] = None

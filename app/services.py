"""Business logic for books."""
from typing import List

from . import models


def search_books(q: str = "") -> List[dict]:
    """Return books whose title or author contains q (case-insensitive); all if q is empty."""
    return models.search_books(q)

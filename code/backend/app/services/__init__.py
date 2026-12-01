import re


class AppError(Exception):
    """Domain error mapped to an HTTP response (never exposes internals)."""

    def __init__(self, status_code: int, code: str, message: str):
        super().__init__(message)
        self.status_code = status_code
        self.code = code
        self.message = message


def normalize_plate(plate: str) -> str:
    """Uppercase and strip spaces/hyphens (BR-10)."""
    return re.sub(r"[\s-]", "", plate or "").upper()

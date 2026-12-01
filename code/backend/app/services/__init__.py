"""Business services."""


class ServiceError(Exception):
    """Domain error mapped to an HTTP response by the app (BR-32, BR-33)."""

    def __init__(self, status_code: int, message: str, code: str | None = None):
        super().__init__(message)
        self.status_code = status_code
        self.message = message
        self.code = code

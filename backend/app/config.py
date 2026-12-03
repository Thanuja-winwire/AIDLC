import os


class Settings:
    """Settings read from environment variables, with local-dev defaults."""

    def __init__(self) -> None:
        self.secret_key = os.getenv("SECRET_KEY", "dev-secret-change-me")
        self.token_expire_minutes = int(os.getenv("TOKEN_EXPIRE_MINUTES", "60"))
        self.frontend_origin = os.getenv("FRONTEND_ORIGIN", "http://localhost:5173")
        self.database_url = os.getenv("DATABASE_URL", "sqlite:///./expenses.db")


def get_settings() -> Settings:
    return Settings()

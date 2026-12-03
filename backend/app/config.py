import os


class Settings:
    """Application settings read from environment variables."""

    def __init__(self) -> None:
        self.database_url: str = os.getenv("DATABASE_URL", "sqlite:///./laundry.db")
        self.secret_key: str = os.getenv("SECRET_KEY", "dev-secret-change-me")
        self.token_expire_minutes: int = int(os.getenv("TOKEN_EXPIRE_MINUTES", "60"))


settings = Settings()

"""Application settings read from environment variables."""
import os


class Settings:
    def __init__(self) -> None:
        self.database_url: str = os.getenv("DATABASE_URL", "sqlite:///./laundry.db")
        self.secret_key: str = os.getenv("SECRET_KEY", "dev-secret-change-me")
        self.token_expire_minutes: int = int(os.getenv("TOKEN_EXPIRE_MINUTES", "480"))
        self.algorithm: str = "HS256"


settings = Settings()

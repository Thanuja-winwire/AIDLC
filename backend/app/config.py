import os
from dataclasses import dataclass, field


def _split(value: str) -> list[str]:
    return [item.strip() for item in value.split(",") if item.strip()]


@dataclass(frozen=True)
class Settings:
    database_url: str = "sqlite:///./laundry.db"
    secret_key: str = "dev-secret-change-me"
    algorithm: str = "HS256"
    token_expire_minutes: int = 60
    admin_name: str = "Administrator"
    admin_email: str = "admin@example.com"
    admin_password: str = "Admin@12345"
    cors_origins: list[str] = field(default_factory=lambda: ["http://localhost:5173"])


def get_settings() -> Settings:
    """Read settings from environment variables, falling back to dev defaults."""
    return Settings(
        database_url=os.getenv("DATABASE_URL", "sqlite:///./laundry.db"),
        secret_key=os.getenv("SECRET_KEY", "dev-secret-change-me"),
        token_expire_minutes=int(os.getenv("TOKEN_EXPIRE_MINUTES", "60")),
        admin_name=os.getenv("ADMIN_NAME", "Administrator"),
        admin_email=os.getenv("ADMIN_EMAIL", "admin@example.com"),
        admin_password=os.getenv("ADMIN_PASSWORD", "Admin@12345"),
        cors_origins=_split(os.getenv("CORS_ORIGINS", "http://localhost:5173")),
    )


settings = get_settings()

# Module-level aliases kept for code written against the earlier flat config.
DATABASE_URL = settings.database_url
CORS_ORIGINS = settings.cors_origins

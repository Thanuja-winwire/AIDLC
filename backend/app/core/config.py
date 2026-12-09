import os


class Settings:
    """Environment-driven settings with safe local-dev defaults."""

    database_url: str = os.getenv("DATABASE_URL", "sqlite:///./lms.db")
    jwt_secret: str = os.getenv("JWT_SECRET") or os.getenv(
        "SECRET_KEY", "dev-only-secret-change-me"
    )
    jwt_algorithm: str = "HS256"
    access_token_minutes: int = int(os.getenv("ACCESS_TOKEN_MINUTES", "60"))
    cors_origins: list[str] = [
        origin.strip()
        for origin in os.getenv(
            "CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
        ).split(",")
        if origin.strip()
    ]


settings = Settings()

# Flat aliases kept for code written against the constant-style config.
DATABASE_URL = settings.database_url
SECRET_KEY = settings.jwt_secret
ALGORITHM = settings.jwt_algorithm
ACCESS_TOKEN_MINUTES = settings.access_token_minutes
CORS_ORIGINS = settings.cors_origins

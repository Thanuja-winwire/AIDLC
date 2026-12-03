import os


class Settings:
    """Settings read from environment variables, with local-dev defaults."""

    def __init__(self) -> None:
        self.database_url = os.getenv("DATABASE_URL", "sqlite:///./laundry.db")
        self.secret_key = os.getenv("SECRET_KEY", "dev-secret-change-me")
        self.token_expire_minutes = int(os.getenv("TOKEN_EXPIRE_MINUTES", "480"))
        self.cors_origins = [
            o.strip()
            for o in os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",")
            if o.strip()
        ]
        self.admin_email = os.getenv("ADMIN_EMAIL", "admin@example.com")
        self.admin_password = os.getenv("ADMIN_PASSWORD", "ChangeMe123")
        self.algorithm = "HS256"


settings = Settings()

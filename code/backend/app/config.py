import os
import secrets


class Settings:
    """Runtime configuration read from environment variables."""

    def __init__(self) -> None:
        self.database_url = os.getenv("DATABASE_URL", "sqlite:///./parking.db")
        key = os.getenv("SECRET_KEY")
        if not key:
            key = secrets.token_urlsafe(48)
            print("WARNING: SECRET_KEY not set; generated a temporary key (tokens reset on restart).")
        self.secret_key = key
        self.token_minutes = int(os.getenv("TOKEN_MINUTES", "60"))
        self.admin_email = os.getenv("ADMIN_EMAIL", "admin@example.com").strip().lower()
        self.admin_password = os.getenv("ADMIN_PASSWORD", "")
        self.cors_origins = [o.strip() for o in os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",") if o.strip()]
        self.login_rate_limit = int(os.getenv("LOGIN_RATE_LIMIT", "20"))
        self.max_failed_logins = 5
        self.lockout_minutes = 15


settings = Settings()

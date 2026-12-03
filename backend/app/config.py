import os


class Settings:
    def __init__(self) -> None:
        self.database_url = os.getenv("DATABASE_URL", "sqlite:///./laundry.db")
        self.secret_key = os.getenv("SECRET_KEY", "dev-secret-change-me")
        self.token_expire_minutes = int(os.getenv("TOKEN_EXPIRE_MINUTES", "60"))
        self.admin_email = os.getenv("ADMIN_EMAIL", "admin@example.com")
        self.admin_password = os.getenv("ADMIN_PASSWORD", "admin12345")
        self.algorithm = "HS256"


settings = Settings()

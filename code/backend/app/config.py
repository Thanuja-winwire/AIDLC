from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str = "sqlite:///./parking.db"
    jwt_secret: str = "dev-only-secret-change-me-please-0123456789"
    jwt_algorithm: str = "HS256"
    jwt_expire_minutes: int = 60
    admin_email: str = "admin@example.com"
    admin_password: str = "ChangeMe123"
    cors_origins: str = "http://localhost:5173"
    login_max_failures: int = 5
    login_lock_minutes: int = 15
    login_rate_limit_per_minute: int = 20
    # Reservation rules (BR-12, BR-15)
    reservation_max_hours: int = 24
    reservation_grace_minutes: int = 30

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()

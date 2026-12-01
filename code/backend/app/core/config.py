from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str = "postgresql+psycopg2://food:food@localhost:5432/foodrescue"
    jwt_secret: str = "dev-secret-change-me"
    jwt_expire_minutes: int = 480
    admin_email: str = "admin@foodrescue.local"
    admin_password: str = "ChangeMe123!"
    cors_origins: str = "http://localhost:5173"
    run_scheduler: bool = True
    expiry_interval_minutes: int = 5
    expiring_soon_hours: int = 24
    bcrypt_rounds: int = 12


@lru_cache
def get_settings() -> Settings:
    return Settings()

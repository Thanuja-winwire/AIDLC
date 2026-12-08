from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    database_url: str = "sqlite:///./laundry.db"
    jwt_secret: str = "change-me-in-production"
    jwt_algorithm: str = "HS256"
    access_token_minutes: int = 60 * 8
    cors_origins: list[str] = ["http://localhost:5173", "http://127.0.0.1:5173"]

    model_config = SettingsConfigDict(env_prefix="LAUNDRY_", env_file=".env", extra="ignore")

    @property
    def secret_key(self) -> str:
        """Alias for code written against the earlier `secret_key` name."""
        return self.jwt_secret

    @property
    def jwt_expire_minutes(self) -> int:
        """Alias for code written against this story's earlier setting name."""
        return self.access_token_minutes


settings = Settings()

# Legacy constant names kept for code written against the earlier config shape.
DATABASE_URL = settings.database_url
JWT_SECRET = settings.jwt_secret
JWT_ALGORITHM = settings.jwt_algorithm
JWT_EXPIRE_MINUTES = settings.access_token_minutes
CORS_ORIGINS = settings.cors_origins
# Names used by the staff-side (US-5..7, US-10) code.
SECRET_KEY = settings.jwt_secret
ACCESS_TOKEN_MINUTES = settings.access_token_minutes

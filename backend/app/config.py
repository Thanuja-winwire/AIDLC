from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str = "sqlite:///./app.db"
    jwt_secret: str = "dev-only-secret-change-me"
    jwt_algorithm: str = "HS256"
    jwt_expire_minutes: int = 60
    cookie_name: str = "access_token"
    cors_origins: str = "http://localhost:5173"
    cookie_secure: bool = False

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]

    # Aliases kept for code written against the expense-story naming.
    @property
    def secret_key(self) -> str:
        return self.jwt_secret

    @property
    def token_expire_minutes(self) -> int:
        return self.jwt_expire_minutes

    @property
    def frontend_origin(self) -> str:
        return self.cors_origin_list[0] if self.cors_origin_list else ""


settings = Settings()


def get_settings() -> Settings:
    return settings

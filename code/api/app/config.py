"""Application settings, read from the environment (and an optional .env file)."""

import os
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path

from dotenv import load_dotenv

API_DIR = Path(__file__).resolve().parents[1]
DEFAULT_DATABASE_URL = f"sqlite:///{(API_DIR / 'skilltrack.db').as_posix()}"
DEFAULT_CORS_ORIGINS = "http://localhost:5173"
DEFAULT_TOKEN_EXPIRE_MINUTES = 480
DEFAULT_DEMO_PASSWORD = "SkillTrack123!"


@dataclass(frozen=True)
class Settings:
    jwt_secret: str
    database_url: str
    cors_origins: tuple[str, ...]
    token_expire_minutes: int
    demo_password: str


def load_settings() -> Settings:
    """Build settings from the environment. Real variables win over the .env file."""
    load_dotenv(API_DIR / ".env")

    jwt_secret = os.getenv("JWT_SECRET", "").strip()
    if not jwt_secret:
        raise RuntimeError(
            "JWT_SECRET is not set. Set it in the environment or in api/.env "
            "(see .env.example)."
        )

    origins = os.getenv("CORS_ORIGINS", DEFAULT_CORS_ORIGINS)
    return Settings(
        jwt_secret=jwt_secret,
        database_url=os.getenv("DATABASE_URL") or DEFAULT_DATABASE_URL,
        cors_origins=tuple(o.strip() for o in origins.split(",") if o.strip()),
        token_expire_minutes=int(
            os.getenv("TOKEN_EXPIRE_MINUTES") or DEFAULT_TOKEN_EXPIRE_MINUTES
        ),
        demo_password=os.getenv("DEMO_PASSWORD") or DEFAULT_DEMO_PASSWORD,
    )


@lru_cache
def get_settings() -> Settings:
    return load_settings()

"""Shared fixtures: test settings and a fresh in-memory database per test."""

from collections.abc import Iterator

import pytest
from sqlalchemy import Engine
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool

from app.config import Settings
from app.database import init_db, make_engine


@pytest.fixture
def settings() -> Settings:
    return Settings(
        jwt_secret="test-secret-that-is-long-enough-for-hs256",
        database_url="sqlite://",
        cors_origins=("http://localhost:5173",),
        token_expire_minutes=60,
        demo_password="DemoPassword1!",
    )


@pytest.fixture
def engine(settings: Settings) -> Iterator[Engine]:
    # StaticPool keeps one connection, so every session sees the same memory database.
    test_engine = make_engine(settings.database_url, poolclass=StaticPool)
    init_db(test_engine)
    yield test_engine
    test_engine.dispose()


@pytest.fixture
def db(engine: Engine) -> Iterator[Session]:
    with Session(engine, autoflush=False) as session:
        yield session

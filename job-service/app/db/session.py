import os
from collections.abc import Generator

from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker

from app.models.profile import Base

DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql://root:root@localhost:5432/root",
)

engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True,
    pool_size=5,
    max_overflow=10,
)

SessionLocal = sessionmaker(
    bind=engine,
    class_=Session,
    autoflush=False,
    autocommit=False,
    expire_on_commit=False,
)


def init_db() -> None:
    """Create tables for local/dev setups; prefer Alembic migrations in production."""
    Base.metadata.create_all(bind=engine)


def get_db() -> Generator[Session]:
    """Yield a database session per request and close it when finished."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

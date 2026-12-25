
import os
from pathlib import Path

from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker


# Backend directory
BASE_DIR = Path(__file__).resolve().parent

# Read database URL from environment
DATABASE_URL = os.getenv("DATABASE_URL")

# Use SQLite locally if DATABASE_URL is not configured
if not DATABASE_URL:
    DATABASE_PATH = BASE_DIR / "bookhaven.db"
    DATABASE_URL = f"sqlite:///{DATABASE_PATH.as_posix()}"

# Normalize PostgreSQL URLs for Psycopg 3
if DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = DATABASE_URL.replace(
        "postgres://",
        "postgresql+psycopg://",
        1
    )
elif DATABASE_URL.startswith("postgresql://"):
    DATABASE_URL = DATABASE_URL.replace(
        "postgresql://",
        "postgresql+psycopg://",
        1
    )

# Configure database engine
connect_args = (
    {"check_same_thread": False}
    if DATABASE_URL.startswith("sqlite")
    else {}
)

engine = create_engine(
    DATABASE_URL,
    connect_args=connect_args,
    pool_pre_ping=True
)

# Create database session
SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

# Base class for database models
Base = declarative_base()


# Database connection dependency
def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()

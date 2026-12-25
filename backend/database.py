
from pathlib import Path

from sqlalchemy import create_engine
from sqlalchemy.engine import URL
from sqlalchemy.orm import declarative_base, sessionmaker


# Store the database in the backend directory
BASE_DIR = Path(__file__).resolve().parent
DATABASE_PATH = BASE_DIR / "bookhaven.db"

DATABASE_URL = URL.create(
    drivername="sqlite",
    database=str(DATABASE_PATH)
)


# Create database engine
engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False}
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

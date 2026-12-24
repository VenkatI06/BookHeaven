from sqlalchemy import Column, Integer, String, Text, DateTime
from sqlalchemy.sql import func

from database import Base


class SavedBook(Base):
    __tablename__ = "saved_books"

    id = Column(Integer, primary_key=True, index=True)

    google_book_id = Column(
        String(100),
        unique=True,
        nullable=False,
        index=True
    )

    title = Column(String(500), nullable=False)

    authors = Column(Text, nullable=True)

    publisher = Column(String(255), nullable=True)

    published_date = Column(String(50), nullable=True)

    thumbnail = Column(Text, nullable=True)

    description = Column(Text, nullable=True)

    info_link = Column(Text, nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )
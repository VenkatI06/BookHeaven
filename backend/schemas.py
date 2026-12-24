from pydantic import BaseModel, ConfigDict
from typing import Optional


class SavedBookCreate(BaseModel):
    google_book_id: str
    title: str
    authors: Optional[str] = None
    publisher: Optional[str] = None
    published_date: Optional[str] = None
    thumbnail: Optional[str] = None
    description: Optional[str] = None
    info_link: Optional[str] = None


class SavedBookResponse(SavedBookCreate):
    id: int

    model_config = ConfigDict(from_attributes=True)

from typing import Optional

from pydantic import BaseModel, ConfigDict, Field, field_validator


class SavedBookCreate(BaseModel):
    google_book_id: str = Field(min_length=1, max_length=100)
    title: str = Field(min_length=1, max_length=500)

    authors: Optional[str] = None
    publisher: Optional[str] = Field(default=None, max_length=255)
    published_date: Optional[str] = Field(default=None, max_length=50)
    thumbnail: Optional[str] = None
    description: Optional[str] = None
    info_link: Optional[str] = None

    @field_validator("google_book_id", "title")
    @classmethod
    def validate_non_empty_strings(cls, value: str) -> str:
        value = value.strip()

        if not value:
            raise ValueError("This field cannot be empty or whitespace.")

        return value


class SavedBookResponse(SavedBookCreate):
    id: int

    model_config = ConfigDict(from_attributes=True)


import os
from contextlib import asynccontextmanager
from typing import Literal

import httpx
from fastapi import FastAPI, HTTPException, Depends, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from config import settings
from database import Base, engine, get_db
from models import SavedBook
from schemas import SavedBookCreate, SavedBookResponse


GOOGLE_BOOKS_URL = "https://www.googleapis.com/books/v1/volumes"


# Application lifespan
@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(
    title="BookHaven API",
    description="Backend API for searching, saving and deleting books",
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json"
)


# CORS configuration
allowed_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173"
]

frontend_url = os.getenv("FRONTEND_URL", "").strip().rstrip("/")

if frontend_url:
    allowed_origins.append(frontend_url)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {"message": "Welcome to BookHaven API!"}


# Search books with filters and pagination
@app.get("/api/books")
async def search_books(
    query: str,
    sort: Literal["relevance", "newest"] = "relevance",
    language: str | None = None,
    category: str | None = None,
    start_index: int = Query(default=0, ge=0),
    max_results: int = Query(default=20, ge=1, le=40)
):
    if not query.strip():
        raise HTTPException(
            status_code=400,
            detail="Search query cannot be empty."
        )

    google_query = query.strip()

    if category and category.strip():
        google_query += f" subject:{category.strip()}"

    params = {
        "q": google_query,
        "maxResults": max_results,
        "startIndex": start_index,
        "orderBy": sort,
        "key": settings.GOOGLE_BOOKS_API_KEY
    }

    if language and language.strip():
        params["langRestrict"] = language.strip().lower()

    try:
        async with httpx.AsyncClient(timeout=20.0) as client:
            response = await client.get(
                GOOGLE_BOOKS_URL,
                params=params
            )

        if response.is_error:
            print(
                "Google Books API returned status:",
                response.status_code
            )

            raise HTTPException(
                status_code=502,
                detail="Google Books API request failed."
            )

        data = response.json()

        if not isinstance(data, dict):
            raise ValueError("Unexpected Google Books API response.")

        return {
            "totalItems": data.get("totalItems", 0),
            "startIndex": data.get("startIndex", start_index),
            "maxResults": data.get("itemsPerPage", max_results),
            "items": data.get("items", [])
        }

    except httpx.RequestError as error:
        print(
            "Google Books connection error:",
            type(error).__name__
        )

        raise HTTPException(
            status_code=503,
            detail="Unable to connect to Google Books API."
        ) from error

    except ValueError as error:
        print("Google Books API returned invalid JSON.")

        raise HTTPException(
            status_code=502,
            detail="Google Books API returned an invalid response."
        ) from error


# Save a book
@app.post(
    "/api/saved-books",
    response_model=SavedBookResponse,
    status_code=201
)
def save_book(
    book: SavedBookCreate,
    db: Session = Depends(get_db)
):
    existing_book = db.query(SavedBook).filter(
        SavedBook.google_book_id == book.google_book_id
    ).first()

    if existing_book:
        raise HTTPException(
            status_code=409,
            detail="This book is already saved."
        )

    new_book = SavedBook(**book.model_dump())

    try:
        db.add(new_book)
        db.commit()
        db.refresh(new_book)

    except IntegrityError as error:
        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="This book is already saved."
        ) from error

    return new_book


# Get all saved books
@app.get(
    "/api/saved-books",
    response_model=list[SavedBookResponse]
)
def get_saved_books(db: Session = Depends(get_db)):
    return (
        db.query(SavedBook)
        .order_by(SavedBook.created_at.desc())
        .all()
    )


# Delete a saved book
@app.delete("/api/saved-books/{book_id}")
def delete_saved_book(
    book_id: int,
    db: Session = Depends(get_db)
):
    book = db.query(SavedBook).filter(
        SavedBook.id == book_id
    ).first()

    if not book:
        raise HTTPException(
            status_code=404,
            detail="Saved book not found."
        )

    db.delete(book)
    db.commit()

    return {
        "message": "Book deleted successfully.",
        "book_id": book_id
    }

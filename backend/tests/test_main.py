
import pytest

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from main import app
from database import Base, get_db


# Separate in-memory database for testing
TEST_DATABASE_URL = "sqlite://"

test_engine = create_engine(
    TEST_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool
)

TestingSessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=test_engine
)


def override_get_db():
    db = TestingSessionLocal()

    try:
        yield db
    finally:
        db.close()


@pytest.fixture
def client():
    Base.metadata.create_all(bind=test_engine)

    app.dependency_overrides[get_db] = override_get_db

    with TestClient(app) as test_client:
        yield test_client

    app.dependency_overrides.clear()
    Base.metadata.drop_all(bind=test_engine)


# Mock Google Books API response
class MockGoogleResponse:
    is_error = False

    def json(self):
        return {
            "totalItems": 100,
            "startIndex": 20,
            "itemsPerPage": 5,
            "items": [
                {
                    "id": "book_1",
                    "volumeInfo": {
                        "title": "Python Programming",
                        "authors": ["John Smith"]
                    }
                }
            ]
        }


class MockAsyncClient:
    def __init__(self, *args, **kwargs):
        self.params = None

    async def __aenter__(self):
        return self

    async def __aexit__(self, *args):
        pass

    async def get(self, url, params):
        self.params = params
        return MockGoogleResponse()


def test_home_endpoint(client):
    response = client.get("/")

    assert response.status_code == 200
    assert response.json() == {
        "message": "Welcome to BookHaven API!"
    }


def test_save_book(client):
    book_data = {
        "google_book_id": "test_book_101",
        "title": "Python Programming",
        "authors": "John Smith",
        "publisher": "Tech Publications",
        "published_date": "2025",
        "thumbnail": "",
        "description": "A Python programming guide.",
        "info_link": ""
    }

    response = client.post(
        "/api/saved-books",
        json=book_data
    )

    assert response.status_code == 201
    assert response.json()["title"] == "Python Programming"


def test_get_saved_books(client):
    book_data = {
        "google_book_id": "test_book_102",
        "title": "Data Structures",
        "authors": "Jane Doe"
    }

    client.post("/api/saved-books", json=book_data)

    response = client.get("/api/saved-books")

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["title"] == "Data Structures"


def test_duplicate_book(client):
    book_data = {
        "google_book_id": "test_book_103",
        "title": "Learning SQL"
    }

    first_response = client.post(
        "/api/saved-books",
        json=book_data
    )

    second_response = client.post(
        "/api/saved-books",
        json=book_data
    )

    assert first_response.status_code == 201
    assert second_response.status_code == 409
    assert second_response.json()["detail"] == "This book is already saved."


def test_delete_saved_book(client):
    book_data = {
        "google_book_id": "test_book_104",
        "title": "Machine Learning"
    }

    save_response = client.post(
        "/api/saved-books",
        json=book_data
    )

    book_id = save_response.json()["id"]

    delete_response = client.delete(
        f"/api/saved-books/{book_id}"
    )

    assert delete_response.status_code == 200

    remaining_books = client.get("/api/saved-books")

    assert remaining_books.json() == []


def test_delete_nonexistent_book(client):
    response = client.delete("/api/saved-books/9999")

    assert response.status_code == 404
    assert response.json()["detail"] == "Saved book not found."


# New search endpoint tests

def test_empty_search_query(client):
    response = client.get(
        "/api/books",
        params={"query": "   "}
    )

    assert response.status_code == 400
    assert response.json()["detail"] == "Search query cannot be empty."


def test_search_books_success(client, monkeypatch):
    monkeypatch.setattr(
        "main.httpx.AsyncClient",
        MockAsyncClient
    )

    response = client.get(
        "/api/books",
        params={"query": "Python"}
    )

    assert response.status_code == 200

    data = response.json()

    assert data["totalItems"] == 100
    assert data["startIndex"] == 20
    assert data["maxResults"] == 5
    assert len(data["items"]) == 1
    assert data["items"][0]["volumeInfo"]["title"] == "Python Programming"


def test_search_books_pagination(client, monkeypatch):
    monkeypatch.setattr(
        "main.httpx.AsyncClient",
        MockAsyncClient
    )

    response = client.get(
        "/api/books",
        params={
            "query": "Python",
            "start_index": 20,
            "max_results": 5
        }
    )

    assert response.status_code == 200

    data = response.json()

    assert data["startIndex"] == 20
    assert data["maxResults"] == 5


def test_invalid_pagination(client):
    response = client.get(
        "/api/books",
        params={
            "query": "Python",
            "start_index": -1,
            "max_results": 0
        }
    )

    assert response.status_code == 422

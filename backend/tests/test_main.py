
import httpx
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

    try:
        with TestClient(app) as test_client:
            yield test_client
    finally:
        app.dependency_overrides.clear()
        Base.metadata.drop_all(bind=test_engine)


# Mock Google Books API success response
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
    def __init__(self, *args, response=None, error=None, **kwargs):
        self.response = response or MockGoogleResponse()
        self.error = error

    async def __aenter__(self):
        return self

    async def __aexit__(self, *args):
        pass

    async def get(self, url, params):
        if self.error:
            raise self.error

        return self.response


# Mock Google Books HTTP error
class MockHTTPErrorResponse:
    is_error = True
    status_code = 429
    text = "API request limit exceeded"


# Mock invalid JSON response
class MockInvalidJSONResponse:
    is_error = False

    def json(self):
        raise ValueError("Invalid JSON")


# Mock unexpected JSON structure
class MockUnexpectedResponse:
    is_error = False

    def json(self):
        return ["unexpected", "response"]


# Home endpoint
def test_home_endpoint(client):
    response = client.get("/")

    assert response.status_code == 200
    assert response.json() == {
        "message": "Welcome to BookHaven API!"
    }


# Save book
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


# Get saved books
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


# Duplicate book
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


# Delete saved book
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


# Delete nonexistent book
def test_delete_nonexistent_book(client):
    response = client.delete("/api/saved-books/9999")

    assert response.status_code == 404
    assert response.json()["detail"] == "Saved book not found."


# Empty search query
def test_empty_search_query(client):
    response = client.get(
        "/api/books",
        params={"query": "   "}
    )

    assert response.status_code == 400
    assert response.json()["detail"] == "Search query cannot be empty."


# Successful book search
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


# Search pagination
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


# Invalid pagination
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


# Google Books API HTTP error
def test_google_books_http_error(client, monkeypatch):
    monkeypatch.setattr(
        "main.httpx.AsyncClient",
        lambda *args, **kwargs: MockAsyncClient(
            response=MockHTTPErrorResponse()
        )
    )

    response = client.get(
        "/api/books",
        params={"query": "Python"}
    )

    assert response.status_code == 502
    assert response.json()["detail"] == "Google Books API request failed."


# Google Books API connection error
def test_google_books_connection_error(client, monkeypatch):
    monkeypatch.setattr(
        "main.httpx.AsyncClient",
        lambda *args, **kwargs: MockAsyncClient(
            error=httpx.ConnectError("Connection failed")
        )
    )

    response = client.get(
        "/api/books",
        params={"query": "Python"}
    )

    assert response.status_code == 503
    assert response.json()["detail"] == "Unable to connect to Google Books API."


# Google Books API invalid JSON
def test_google_books_invalid_json(client, monkeypatch):
    monkeypatch.setattr(
        "main.httpx.AsyncClient",
        lambda *args, **kwargs: MockAsyncClient(
            response=MockInvalidJSONResponse()
        )
    )

    response = client.get(
        "/api/books",
        params={"query": "Python"}
    )

    assert response.status_code == 502
    assert response.json()["detail"] == "Google Books API returned an invalid response."


# Google Books API unexpected response structure
def test_google_books_unexpected_response(client, monkeypatch):
    monkeypatch.setattr(
        "main.httpx.AsyncClient",
        lambda *args, **kwargs: MockAsyncClient(
            response=MockUnexpectedResponse()
        )
    )

    response = client.get(
        "/api/books",
        params={"query": "Python"}
    )

    assert response.status_code == 502
    assert response.json()["detail"] == "Google Books API returned an invalid response."


# Invalid book input validation
@pytest.mark.parametrize(
    "book_data",
    [
        {
            "google_book_id": " ",
            "title": "Python Programming"
        },
        {
            "google_book_id": "valid_id",
            "title": "   "
        },
        {
            "google_book_id": "valid_id",
            "title": "A" * 501
        }
    ]
)
def test_invalid_book_data(client, book_data):
    response = client.post(
        "/api/saved-books",
        json=book_data
    )

    assert response.status_code == 422

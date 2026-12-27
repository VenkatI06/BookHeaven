# BookHaven 📚

**Discover books. Explore possibilities. Build your personal reading collection.**

BookHaven is a full-stack book discovery application that helps users search for books, explore book information, apply filters, and manage a personal collection of saved books.

It integrates the Google Books API with a React frontend, FastAPI backend, and PostgreSQL database in production.

**Live Demo:** https://book-heaven-henna.vercel.app/

**Backend API:** https://bookhaven-api-9lah.onrender.com

**API Documentation:** https://bookhaven-api-9lah.onrender.com/docs

---

## ✨ Features

- **Book Discovery:** Search books by title, author, or keyword.
- **Advanced Filtering:** Filter books by language and category.
- **Sorting:** Sort results by relevance, newest, or title (A–Z).
- **Pagination:** Navigate through search results.
- **Book Details:** Explore descriptions, authors, publishers, and publication dates.
- **Personal Reading Shelf:** Save favorite books.
- **Collection Management:** View and remove saved books.
- **Responsive Design:** User-friendly interface across screen sizes.
- **Error Handling:** Handles empty searches, unavailable results, and backend connection errors.

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, JavaScript, CSS |
| Build Tool | Vite |
| Backend | Python, FastAPI |
| Database | SQLite (local), Neon PostgreSQL (production) |
| ORM | SQLAlchemy |
| Validation | Pydantic |
| External API | Google Books API |
| HTTP Client | HTTPX |
| Backend Testing | Pytest |
| Frontend Testing | Vitest, React Testing Library |
| Version Control | Git, GitHub |
| Frontend Hosting | Vercel |
| Backend Hosting | Render |
| Database Hosting | Neon |

## 🏗️ Project Architecture

```text
BookHaven/
│
├── backend/
│   ├── tests/
│   │   └── test_main.py
│   ├── .env.example
│   ├── config.py
│   ├── database.py
│   ├── main.py
│   ├── models.py
│   ├── schemas.py
│   └── requirements.txt
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── test/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── screenshots/
├── .gitignore
└── README.md
```

### Application Architecture

```text
                 User
                  |
                  v
          React + Vite Frontend
               (Vercel)
                  |
                  | HTTP Requests
                  v
           FastAPI Backend
               (Render)
              /        \
             v          v
      Google Books    SQLAlchemy
          API             |
                          v
                 PostgreSQL
                    (Neon)

        Local development:
        SQLite database
```

## 🚀 Live Deployment

BookHaven is deployed using the following services:

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Production Database | Neon PostgreSQL |
| External Book Data | Google Books API |

The frontend communicates with the FastAPI backend through its deployed API URL. The backend uses Neon PostgreSQL for persistent production storage.

**Note:** Render's free service may spin down after inactivity, causing a delay on the first request.

## ⚙️ Installation and Setup

### Prerequisites

Install the following:

- Python 3.10 or later
- Node.js and npm
- Git
- Google Books API key

### 1. Clone the Repository

```bash
git clone https://github.com/VenkatI06/BookHeaven.git

cd BookHeaven
```

### 2. Configure the Backend

Navigate to the backend directory:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate the virtual environment:

**Windows (CMD):**

```cmd
venv\Scripts\activate
```

**Windows (PowerShell):**

```powershell
.\venv\Scripts\Activate.ps1
```

**macOS / Linux:**

```bash
source venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create your environment configuration file:

**Windows (CMD):**

```cmd
copy .env.example .env
```

**Windows (PowerShell):**

```powershell
Copy-Item .env.example .env
```

**macOS / Linux:**

```bash
cp .env.example .env
```

Open `backend/.env` and add your Google Books API key:

```env
GOOGLE_BOOKS_API_KEY=your_google_books_api_key
```

**Important:** Never commit your `.env` file or expose API keys publicly.

The backend uses SQLite by default when `DATABASE_URL` is not configured. For production, it uses the configured PostgreSQL database.

### 3. Start the Backend Server

From the `backend` directory:

```bash
python -m uvicorn main:app --reload
```

Backend URL:

```text
http://127.0.0.1:8000
```

Interactive API documentation:

```text
http://127.0.0.1:8000/docs
```

### 4. Configure the Frontend

Open a second terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

For local development, the frontend defaults to:

```text
http://127.0.0.1:8000/api
```

If you need to override this, create a `frontend/.env` file:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api
```

### 5. Start the Frontend

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

Make sure the backend is running while using the application.

## 🔗 API Endpoints

The backend provides the following REST API endpoints:

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | API welcome message |
| GET | `/api/books` | Search books using Google Books API |
| POST | `/api/saved-books` | Save a book |
| GET | `/api/saved-books` | Retrieve saved books |
| DELETE | `/api/saved-books/{book_id}` | Delete a saved book |

### Book Search Query Parameters

| Parameter | Description |
|---|---|
| `query` | Search term |
| `sort` | Sorting preference |
| `language` | Language filter |
| `category` | Book category |
| `start_index` | Pagination starting index |
| `max_results` | Number of results per page |

## 🧪 Testing

### Backend Tests

Navigate to the backend directory, activate the virtual environment, and run:

```bash
python -m pytest
```

### Frontend Tests

Navigate to the frontend directory and run:

```bash
npm run test:run
```

Run ESLint:

```bash
npm run lint
```

Create a production build:

```bash
npm run build
```

## 🔐 Environment Variables

Configure the following variables in the appropriate environment.

| Variable | Purpose |
|---|---|
| `GOOGLE_BOOKS_API_KEY` | Google Books API authentication |
| `DATABASE_URL` | Database connection string; optional locally, required for production PostgreSQL |
| `FRONTEND_URL` | Deployed frontend origin allowed by backend CORS |
| `VITE_API_BASE_URL` | Backend API base URL used by the frontend |

### Production Environment Configuration

**Vercel (Frontend)**

Set the following environment variable in your Vercel project settings:

```env
VITE_API_BASE_URL=https://bookhaven-api-9lah.onrender.com/api
```

**Render (Backend)**

Configure these environment variables in your Render service settings:

```env
GOOGLE_BOOKS_API_KEY=your_google_books_api_key
DATABASE_URL=your_neon_postgresql_connection_string
FRONTEND_URL=https://book-heaven-henna.vercel.app
```

Use your actual credentials in the hosting platform's environment settings. Do not commit secret values to GitHub.

After changing frontend environment variables in Vercel, redeploy the frontend for the changes to take effect.

## 🔮 Future Improvements

- User authentication and personalized reading shelves.
- Book recommendations based on reading preferences.
- Improved search experience and advanced filters.
- Reading history and reading progress tracking.
- Enhanced accessibility and user experience.

## 👨‍💻 Author

**Venkat**

GitHub: https://github.com/VenkatI06

## 📄 License

This project is publicly available on GitHub. No open-source license has currently been specified.

## 📸 Screenshots

### Home Page

![BookHaven Home Page](screenshots/home.png)

### Search

![Book Search](screenshots/search.png)

### Search Results

![Search Results](screenshots/search-results.png)

### My Books

![My Saved Books](screenshots/my-books.png)

### Save Books

![Save Books](screenshots/save-books.png)
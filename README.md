\# BookHaven 📚



\*\*Discover books. Explore possibilities. Build your personal reading collection.\*\*



BookHaven is a full-stack book discovery application that allows users to search for books, explore information, apply filters, and maintain a personal collection of saved books.



The application integrates the Google Books API with a React frontend and a FastAPI backend, using SQLite to persist saved books.



\## ✨ Features



\- \*\*Book Discovery:\*\* Search books by title, author, or keyword.

\- \*\*Advanced Filtering:\*\* Filter books by language and category.

\- \*\*Sorting:\*\* Sort results by relevance, newest, or title (A–Z).

\- \*\*Pagination:\*\* Navigate through search results.

\- \*\*Book Details:\*\* Explore book descriptions, authors, publishers, and publication dates.

\- \*\*Personal Reading Shelf:\*\* Save your favorite books.

\- \*\*Collection Management:\*\* View and remove saved books.

\- \*\*Responsive Design:\*\* User-friendly interface across different screen sizes.

\- \*\*Error Handling:\*\* Handles empty searches, unavailable results, and backend connection errors.



\## 🛠️ Tech Stack



| Layer | Technologies |

|---|---|

| Frontend | React, JavaScript, CSS |

| Build Tool | Vite |

| Backend | Python, FastAPI |

| Database | SQLite |

| ORM | SQLAlchemy |

| Validation | Pydantic |

| External API | Google Books API |

| HTTP Client | HTTPX |

| Backend Testing | Pytest |

| Frontend Testing | Vitest, React Testing Library |

| Version Control | Git, GitHub |



\## 🏗️ Project Architecture



```text

BookHaven/

│

├── backend/

│   ├── tests/

│   │   └── test\_main.py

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

├── .gitignore

└── README.md

```



\## ⚙️ Installation and Setup



\### Prerequisites



Install the following before running the project:



\- Python 3.10 or later

\- Node.js and npm

\- Git

\- Google Books API key



\### 1. Clone the repository



```bash

git clone https://github.com/VenkatI06/BookHeaven.git

cd BookHeaven

```



\### 2. Configure the Backend



Navigate to the backend directory:



```bash

cd backend

```



Create and activate a Python virtual environment:



```bash

python -m venv venv

venv\\Scripts\\activate

```



Install the required dependencies:



```bash

pip install -r requirements.txt

```



Create your environment configuration file:



```bash

copy .env.example .env

```



Open `backend/.env` and add your Google Books API key:



```env

GOOGLE\_BOOKS\_API\_KEY=your\_google\_books\_api\_key\_here

```



\*\*Important:\*\* Never commit your `.env` file or expose your API key publicly.



\### 3. Start the Backend Server



From the `backend` directory, run:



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



\### 4. Configure the Frontend



Open a second terminal and navigate to the frontend directory:



```bash

cd frontend

```



Install dependencies:



```bash

npm install

```



Start the development server:



```bash

npm run dev

```



Frontend URL:



```text

http://localhost:5173

```



Make sure the backend is running while using the application.



\## 🔌 API Endpoints



The backend provides the following REST API endpoints:



| Method | Endpoint | Description |

|---|---|---|

| GET | `/` | API welcome message |

| GET | `/api/books` | Search books using Google Books API |

| POST | `/api/saved-books` | Save a book |

| GET | `/api/saved-books` | Retrieve saved books |

| DELETE | `/api/saved-books/{book\_id}` | Delete a saved book |



\### Book Search Query Parameters



| Parameter | Description |

|---|---|

| `query` | Search term |

| `sort` | Relevance or newest |

| `language` | Language filter |

| `category` | Book category |

| `start\_index` | Pagination starting index |

| `max\_results` | Number of results per page |



\## 🧪 Testing



\### Backend Tests



Navigate to the backend directory and activate the virtual environment.



Run:



```bash

python -m pytest

```



\### Frontend Tests



Navigate to the frontend directory.



Run all tests:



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



\## 🔐 Environment Variables



The backend requires the following environment variable:



| Variable | Description |

|---|---|

| `GOOGLE\_BOOKS\_API\_KEY` | API key used to access Google Books API |



Create a local `.env` file using `.env.example` and provide your own API key.



\## 🚀 Future Improvements



\- User authentication and personalized reading shelves.

\- Book recommendations based on reading preferences.

\- Improved search experience and advanced filters.

\- Deployment with a production database.

\- Enhanced accessibility and user experience.



\## 👨‍💻 Author



\*\*Venkat\*\*



GitHub: \[VenkatI06](https://github.com/VenkatI06)



\## 📄 License



This project is currently shared publicly without a specified open-source license.



\---



\## Screenshots



\### Home Page

!\[BookHaven Home Page](screenshots/home.png)



\### Search

!\[Book Search](screenshots/search.png)



\### Search Results

!\[Search Results](screenshots/search-results.png)



\### My Books

!\[My Saved Books](screenshots/my-books.png)



\### Save Books

!\[Save Books](screenshots/save-books.png)


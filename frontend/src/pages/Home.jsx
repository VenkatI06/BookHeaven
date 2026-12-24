
import { useState } from 'react'
import BookCard from '../components/BookCard'
import { searchBooks } from '../services/bookService'
import './Home.css'

const PAGE_SIZE = 20

function Home() {
  const [searchQuery, setSearchQuery] = useState('')
  const [message, setMessage] = useState('')
  const [books, setBooks] = useState([])
  const [loading, setLoading] = useState(false)
  const [totalItems, setTotalItems] = useState(0)
  const [currentPage, setCurrentPage] = useState(1)

  const [filters, setFilters] = useState({
    sort: 'relevance',
    language: '',
    category: ''
  })

  const totalPages = Math.ceil(totalItems / PAGE_SIZE)

  async function performSearch(page) {
    const query = searchQuery.trim()

    if (!query) {
      setMessage('Please enter a book title or author name.')
      setBooks([])
      setTotalItems(0)
      return
    }

    try {
      setLoading(true)
      setMessage('')

      const results = await searchBooks(
        query,
        filters,
        page,
        PAGE_SIZE
      )

      setBooks(results.items)
      setTotalItems(results.totalItems)
      setCurrentPage(page)

      if (results.items.length === 0) {
        setMessage('No books found. Try changing your search or filters.')
      }
    } catch (error) {
      setMessage(error.message || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  async function handleSearch(event) {
    event.preventDefault()
    await performSearch(1)
  }

  function handleClearSearch() {
    setSearchQuery('')
    setBooks([])
    setTotalItems(0)
    setCurrentPage(1)
    setMessage('')

    setFilters({
      sort: 'relevance',
      language: '',
      category: ''
    })
  }

  function handleFilterChange(event) {
    const { name, value } = event.target

    setFilters((previous) => ({
      ...previous,
      [name]: value
    }))
  }

  return (
    <div className="home-page">
      <section className="hero-section">
        <div className="hero-content">
          <span className="hero-label">
            YOUR NEXT CHAPTER STARTS HERE
          </span>

          <h1>
            Find your next
            <span> great read.</span>
          </h1>

          <p>
            Explore thousands of books, discover new authors,
            and find stories worth remembering.
          </p>

          <form className="hero-search" onSubmit={handleSearch}>
            <input
              type="search"
              placeholder="Search by title, author or keyword..."
              aria-label="Search books"
              value={searchQuery}
              onChange={(event) => {
                setSearchQuery(event.target.value)
                setMessage('')
              }}
            />

            <button type="submit" disabled={loading}>
              {loading ? 'Searching...' : 'Search Books'}
            </button>

            {(searchQuery || books.length > 0 || message) && (
              <button
                type="button"
                className="clear-search-button"
                onClick={handleClearSearch}
                disabled={loading}
              >
                Clear
              </button>
            )}

            <div className="search-filters">
              <div className="filter-control">
                <label htmlFor="sort">Sort by</label>
                <select
                  id="sort"
                  name="sort"
                  value={filters.sort}
                  onChange={handleFilterChange}
                >
                  <option value="relevance">Relevance</option>
                  <option value="newest">Newest</option>
                  <option value="title">Title (A–Z)</option>
                </select>
              </div>

              <div className="filter-control">
                <label htmlFor="language">Language</label>
                <select
                  id="language"
                  name="language"
                  value={filters.language}
                  onChange={handleFilterChange}
                >
                  <option value="">All languages</option>
                  <option value="en">English</option>
                  <option value="fr">French</option>
                  <option value="es">Spanish</option>
                  <option value="de">German</option>
                  <option value="hi">Hindi</option>
                </select>
              </div>

              <div className="filter-control">
                <label htmlFor="category">Category</label>
                <select
                  id="category"
                  name="category"
                  value={filters.category}
                  onChange={handleFilterChange}
                >
                  <option value="">All categories</option>
                  <option value="fiction">Fiction</option>
                  <option value="science">Science</option>
                  <option value="technology">Technology</option>
                  <option value="history">History</option>
                  <option value="business">Business</option>
                </select>
              </div>
            </div>
          </form>

          {loading && (
            <p className="search-message" role="status">
              Finding books for you...
            </p>
          )}

          {message && !loading && (
            <p className="search-message" role="status">
              {message}
            </p>
          )}

          <div className="hero-note">
            Discover. Explore. Read.
          </div>
        </div>

        <div className="hero-decoration">
          <div className="book-placeholder">
            <span>BOOKHAVEN</span>
            <h2>
              Stories
              <br />
              That Stay
            </h2>
            <p>A world of possibilities</p>
          </div>
        </div>
      </section>

      {books.length > 0 && (
        <section className="results-section" id="results">
          <div className="results-heading">
            <div>
              <span className="section-label">YOUR DISCOVERIES</span>
              <h2>Search Results</h2>
              <p>
                Showing {books.length} books on this page
                out of {totalItems} matching results.
              </p>
            </div>
          </div>

          <div className="results-list">
            {books.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>

          {totalPages > 1 && (
            <nav className="pagination" aria-label="Search result pages">
              <button
                type="button"
                onClick={() => performSearch(currentPage - 1)}
                disabled={loading || currentPage === 1}
              >
                Previous
              </button>

              <span>
                Page {currentPage} of {totalPages}
              </span>

              <button
                type="button"
                onClick={() => performSearch(currentPage + 1)}
                disabled={loading || currentPage >= totalPages}
              >
                Next
              </button>
            </nav>
          )}
        </section>
      )}

      <section className="discover-section" id="discover">
        <div className="section-heading">
          <div>
            <span className="section-label">EXPLORE YOUR INTERESTS</span>
            <h2>Discover your next favorite</h2>
          </div>
          <p>A world of stories is waiting for you.</p>
        </div>

        <div className="category-list">
          <div className="category-card">
            <span>01</span>
            <h3>Fiction</h3>
            <p>Stories that take you somewhere new.</p>
          </div>

          <div className="category-card">
            <span>02</span>
            <h3>Science</h3>
            <p>Explore ideas and understand the world.</p>
          </div>

          <div className="category-card">
            <span>03</span>
            <h3>Technology</h3>
            <p>Discover innovation and new possibilities.</p>
          </div>
        </div>
      </section>

      <section className="saved-section">
        <h2>Your reading journey starts here.</h2>
        <p>
          Search for books and build your personal reading list.
        </p>
      </section>

      <footer className="footer">
        <a href="#home" className="footer-logo">
          BookHaven.
        </a>
        <p>Discover stories. Explore possibilities.</p>
        <span>© 2026 BookHaven</span>
      </footer>
    </div>
  )
}

export default Home

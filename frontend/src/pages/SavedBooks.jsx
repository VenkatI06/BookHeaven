
import { useEffect, useState } from 'react'
import {
  getSavedBooks,
  deleteSavedBook
} from '../services/bookService'
import './SavedBooks.css'

function SavedBooks({ onNavigate }) {
  const [books, setBooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deletingId, setDeletingId] = useState(null)

  useEffect(() => {
    async function fetchBooks() {
      try {
        setLoading(true)
        setError('')

        const data = await getSavedBooks()
        setBooks(data)
      } catch (err) {
        setError(err.message || 'Unable to load your saved books.')
      } finally {
        setLoading(false)
      }
    }

    fetchBooks()
  }, [])

  async function handleDelete(bookId) {
    try {
      setDeletingId(bookId)
      setError('')

      await deleteSavedBook(bookId)

      setBooks((previousBooks) =>
        previousBooks.filter((book) => book.id !== bookId)
      )
    } catch (err) {
      setError(err.message || 'Unable to remove this book.')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="saved-books-page" id="saved-books">
      <section className="saved-books-hero">
        <span className="section-label">YOUR PERSONAL COLLECTION</span>
        <h1>My Reading Shelf</h1>
        <p>
          Every great journey begins with a book.
          Keep your favorite discoveries close.
        </p>

        {!loading && (
          <div className="saved-books-count">
            {books.length} {books.length === 1 ? 'BOOK' : 'BOOKS'} SAVED
          </div>
        )}
      </section>

      <section className="saved-books-content">
        {loading && (
          <div className="saved-books-message" role="status">
            <div className="loading-spinner" />
            <p>Loading your reading collection...</p>
          </div>
        )}

        {error && (
          <div className="saved-books-error" role="alert">
            {error}
          </div>
        )}

        {!loading && !error && books.length === 0 && (
          <div className="saved-books-empty">
            <div className="empty-book-icon">BOOKS</div>
            <h2>Your shelf is waiting.</h2>
            <p>
              You haven't saved any books yet.
              Explore the library and add your first book.
            </p>

            <button
              type="button"
              className="explore-books-button"
              onClick={() => onNavigate('home')}
            >
              Explore Books
            </button>
          </div>
        )}

        {!loading && books.length > 0 && (
          <>
            <div className="saved-books-heading">
              <div>
                <span className="section-label">BOOKHAVEN LIBRARY</span>
                <h2>Your saved collection</h2>
              </div>

              <p>{books.length} saved</p>
            </div>

            <div className="saved-books-grid">
              {books.map((book) => (
                <article className="saved-book-card" key={book.id}>
                  <div className="saved-book-cover">
                    {book.thumbnail ? (
                      <img
                        src={book.thumbnail.replace('http:', 'https:')}
                        alt={`Cover of ${book.title}`}
                        loading="lazy"
                      />
                    ) : (
                      <div className="saved-no-cover">
                        No Cover Available
                      </div>
                    )}
                  </div>

                  <div className="saved-book-details">
                    <h3>{book.title}</h3>

                    <p className="saved-book-author">
                      {book.authors || 'Unknown Author'}
                    </p>

                    <p className="saved-book-date">
                      {book.published_date || 'Publication date unavailable'}
                    </p>

                    {book.info_link && (
                      <a
                        href={book.info_link}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        View book details
                      </a>
                    )}

                    <button
                      type="button"
                      className="remove-book-button"
                      onClick={() => handleDelete(book.id)}
                      disabled={deletingId !== null}
                    >
                      {deletingId === book.id
                        ? 'Removing...'
                        : 'Remove Book'}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </section>

      <footer className="saved-books-footer">
        <p>BookHaven. — Discover stories. Explore possibilities.</p>
      </footer>
    </div>
  )
}

export default SavedBooks

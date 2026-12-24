
import { useState } from 'react'
import { saveBook } from '../services/bookService'
import './BookCard.css'

function BookCard({ book }) {
  const volumeInfo = book.volumeInfo || {}

  const title = volumeInfo.title || 'Untitled'
  const authors = volumeInfo.authors || ['Unknown Author']
  const publishedDate = volumeInfo.publishedDate || 'Not available'

  const thumbnail =
    volumeInfo.imageLinks?.thumbnail ||
    volumeInfo.imageLinks?.smallThumbnail

  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState(false)
  const [showDetails, setShowDetails] = useState(false)

  async function handleSave() {
    setSaving(true)
    setMessage('')
    setError(false)

    try {
      await saveBook(book)
      setMessage('Book saved successfully!')
    } catch (err) {
      setError(true)
      setMessage(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <article className="book-card">
      <div className="book-cover">
        {thumbnail ? (
          <img
            src={thumbnail.replace('http:', 'https:')}
            alt={`Cover of ${title}`}
            loading="lazy"
          />
        ) : (
          <div className="no-cover">
            No Cover Available
          </div>
        )}
      </div>

      <div className="book-details">
        <h3>{title}</h3>

        <p>
          <strong>Author:</strong> {authors.join(', ')}
        </p>

        <p>
          <strong>Published:</strong> {publishedDate}
        </p>

        {volumeInfo.description && (
          <p className="book-description">
            {volumeInfo.description}
          </p>
        )}

        <button
          type="button"
          className="details-toggle-button"
          onClick={() => setShowDetails((previous) => !previous)}
          aria-expanded={showDetails}
        >
          {showDetails ? 'Hide Details' : 'More Details'}
        </button>

        {showDetails && (
          <div className="book-extra-details">
            <h4>About This Book</h4>

            <p>
              <strong>Publisher:</strong>{' '}
              {volumeInfo.publisher || 'Not available'}
            </p>

            <p>
              <strong>Published Date:</strong>{' '}
              {publishedDate}
            </p>

            <p>
              <strong>Page Count:</strong>{' '}
              {volumeInfo.pageCount || 'Not available'}
            </p>

            <p>
              <strong>Language:</strong>{' '}
              {volumeInfo.language || 'Not available'}
            </p>

            <p>
              <strong>Categories:</strong>{' '}
              {volumeInfo.categories?.join(', ') || 'Not available'}
            </p>

            {volumeInfo.description && (
              <div className="full-book-description">
                <strong>Description:</strong>
                <p>{volumeInfo.description}</p>
              </div>
            )}

            {volumeInfo.infoLink && (
              <a
                href={volumeInfo.infoLink}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open on Google Books
              </a>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="save-book-button"
        >
          {saving ? 'Saving...' : 'Save Book'}
        </button>

        {message && (
          <p
            className={error ? 'save-error' : 'save-success'}
            role="status"
          >
            {message}
          </p>
        )}
      </div>
    </article>
  )
}

export default BookCard

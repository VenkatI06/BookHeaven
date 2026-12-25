
const BACKEND_API = (
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api'
).replace(/\/+$/, '')

export async function searchBooks(query, filters = {}, page = 1, pageSize = 20) {
  const trimmedQuery = query.trim()

  if (!trimmedQuery) {
    return {
      items: [],
      totalItems: 0,
      currentPage: page,
      pageSize
    }
  }

  const params = new URLSearchParams({
    query: trimmedQuery,
    sort: filters.sort === 'title'
      ? 'relevance'
      : filters.sort || 'relevance',
    start_index: String((page - 1) * pageSize),
    max_results: String(pageSize)
  })

  if (filters.language) {
    params.append('language', filters.language)
  }

  if (filters.category) {
    params.append('category', filters.category)
  }

  try {
    const response = await fetch(
      `${BACKEND_API}/books?${params.toString()}`
    )

    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`)
    }

    const data = await response.json()

    let books = data.items || []

    if (filters.sort === 'title') {
      books = [...books].sort((a, b) =>
        (a.volumeInfo?.title || '').localeCompare(
          b.volumeInfo?.title || ''
        )
      )
    }

    return {
      items: books,
      totalItems: data.totalItems || 0,
      currentPage: page,
      pageSize
    }
  } catch (error) {
    console.error('Book Search Error:', error)

    throw new Error(
      error instanceof TypeError
        ? 'Cannot connect to the backend. Check whether FastAPI is running.'
        : error.message,
      { cause: error }
    )
  }
}

export async function saveBook(book) {
  const volumeInfo = book.volumeInfo || {}

  const payload = {
    google_book_id: book.id,
    title: volumeInfo.title || 'Untitled',
    authors: volumeInfo.authors?.join(', ') || null,
    publisher: volumeInfo.publisher || null,
    published_date: volumeInfo.publishedDate || null,
    thumbnail: volumeInfo.imageLinks?.thumbnail || null,
    description: volumeInfo.description || null,
    info_link: volumeInfo.infoLink || null
  }

  const response = await fetch(`${BACKEND_API}/saved-books`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.detail || 'Unable to save book.')
  }

  return data
}

export async function getSavedBooks() {
  const response = await fetch(`${BACKEND_API}/saved-books`)

  if (!response.ok) {
    throw new Error('Unable to load saved books.')
  }

  return response.json()
}

export async function deleteSavedBook(bookId) {
  const response = await fetch(`${BACKEND_API}/saved-books/${bookId}`, {
    method: 'DELETE'
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.detail || 'Unable to delete book.')
  }

  return data
}

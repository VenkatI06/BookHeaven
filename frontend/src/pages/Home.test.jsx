
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import Home from './Home'
import { searchBooks } from '../services/bookService'

vi.mock('../services/bookService', () => ({
  searchBooks: vi.fn()
}))

vi.mock('../components/BookCard', () => ({
  default: ({ book }) => (
    <article>
      {book.volumeInfo.title}
    </article>
  )
}))

describe('BookHaven Home Page', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('searches for books and displays the results', async () => {
    const user = userEvent.setup()

    searchBooks.mockResolvedValue({
      items: [
        {
          id: 'book_101',
          volumeInfo: {
            title: 'Harry Potter and the Sorcerer Stone'
          }
        }
      ],
      totalItems: 1,
      currentPage: 1,
      pageSize: 20
    })

    render(<Home />)

    const searchInput = screen.getByRole('searchbox', {
      name: 'Search books'
    })

    await user.type(searchInput, 'Harry Potter')

    await user.click(
      screen.getByRole('button', {
        name: 'Search Books'
      })
    )

    expect(searchBooks).toHaveBeenCalledWith(
      'Harry Potter',
      expect.objectContaining({
        sort: 'relevance'
      }),
      1,
      20
    )

    expect(
      await screen.findByText(
        'Harry Potter and the Sorcerer Stone'
      )
    ).toBeInTheDocument()
  })
})


import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import BookCard from './BookCard'
import { saveBook } from '../services/bookService'

vi.mock('../services/bookService', () => ({
  saveBook: vi.fn()
}))

const mockBook = {
  id: 'book_101',
  volumeInfo: {
    title: 'The Alchemist',
    authors: ['Paulo Coelho'],
    publisher: 'HarperOne',
    publishedDate: '2005',
    pageCount: 208,
    language: 'en',
    categories: ['Fiction'],
    description: 'A young shepherd travels in search of treasure.',
    infoLink: 'https://books.google.com/'
  }
}

describe('BookCard Component', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('displays the book information', () => {
    render(<BookCard book={mockBook} />)

    expect(screen.getByText('The Alchemist')).toBeInTheDocument()
    expect(screen.getByText(/Paulo Coelho/)).toBeInTheDocument()
  })

  it('expands and hides additional book details', async () => {
    const user = userEvent.setup()

    render(<BookCard book={mockBook} />)

    await user.click(
      screen.getByRole('button', { name: /more details/i })
    )

    expect(screen.getByText('HarperOne')).toBeInTheDocument()
    expect(screen.getByText('208')).toBeInTheDocument()

    await user.click(
      screen.getByRole('button', { name: /hide details/i })
    )

    expect(screen.queryByText('HarperOne')).not.toBeInTheDocument()
  })

  it('saves a book successfully', async () => {
    const user = userEvent.setup()
    saveBook.mockResolvedValue({})

    render(<BookCard book={mockBook} />)

    await user.click(
      screen.getByRole('button', { name: /save book/i })
    )

    expect(saveBook).toHaveBeenCalledWith(mockBook)

    expect(
      await screen.findByText('Book saved successfully!')
    ).toBeInTheDocument()
  })
})


import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import SavedBooks from './SavedBooks'
import {
  getSavedBooks,
  deleteSavedBook
} from '../services/bookService'

vi.mock('../services/bookService', () => ({
  getSavedBooks: vi.fn(),
  deleteSavedBook: vi.fn()
}))

const mockBooks = [
  {
    id: 1,
    title: 'The Alchemist',
    authors: 'Paulo Coelho',
    published_date: '2005',
    thumbnail: null,
    info_link: null
  },
  {
    id: 2,
    title: 'Atomic Habits',
    authors: 'James Clear',
    published_date: '2018',
    thumbnail: null,
    info_link: null
  }
]

describe('SavedBooks Page', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('loads and displays saved books', async () => {
    getSavedBooks.mockResolvedValue(mockBooks)

    render(<SavedBooks onNavigate={vi.fn()} />)

    expect(
      await screen.findByText('The Alchemist')
    ).toBeInTheDocument()

    expect(screen.getByText('Atomic Habits')).toBeInTheDocument()
    expect(screen.getByText(/2\s+BOOKS\s+SAVED/)).toBeInTheDocument()
  })

  it('displays the empty state when no books are saved', async () => {
    getSavedBooks.mockResolvedValue([])

    const onNavigate = vi.fn()

    render(<SavedBooks onNavigate={onNavigate} />)

    expect(
      await screen.findByText('Your shelf is waiting.')
    ).toBeInTheDocument()

    expect(
      screen.getByText(/You haven't saved any books yet/)
    ).toBeInTheDocument()

    await userEvent.click(
      screen.getByRole('button', { name: 'Explore Books' })
    )

    expect(onNavigate).toHaveBeenCalledWith('home')
  })

  it('deletes a saved book successfully', async () => {
    const user = userEvent.setup()

    getSavedBooks.mockResolvedValue(mockBooks)
    deleteSavedBook.mockResolvedValue({
      message: 'Book deleted successfully.'
    })

    render(<SavedBooks onNavigate={vi.fn()} />)

    await screen.findByText('The Alchemist')

    await user.click(
      screen.getAllByRole('button', { name: 'Remove Book' })[0]
    )

    await waitFor(() => {
      expect(deleteSavedBook).toHaveBeenCalledWith(1)
      expect(screen.queryByText('The Alchemist')).not.toBeInTheDocument()
    })

    expect(screen.getByText('Atomic Habits')).toBeInTheDocument()
  })
})

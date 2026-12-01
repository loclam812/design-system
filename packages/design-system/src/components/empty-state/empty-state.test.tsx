import { render, screen } from '@testing-library/react'
import { EmptyState } from './empty-state.js'

describe('EmptyState', () => {
  it('drops its own frame inside a Card, which already draws one', () => {
    render(<EmptyState title="No visits yet" />)
    expect(document.querySelector('[data-slot=empty-state]')).toHaveClass('in-data-[slot=card]:border-0')
  })

  it('renders title, description and action', () => {
    render(<EmptyState icon={<svg data-testid="icon" />} title="No appointments yet" description="Booked appointments appear here." action={<button>Book appointment</button>} />)
    expect(screen.getByRole('heading', { name: 'No appointments yet' })).toBeInTheDocument()
    expect(screen.getByText('Booked appointments appear here.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Book appointment' })).toBeInTheDocument()
    expect(screen.getByTestId('icon')).toBeInTheDocument()
  })

  it('renders only the title when the rest is omitted', () => {
    render(<EmptyState title="Nothing here" />)
    expect(screen.getByRole('heading', { name: 'Nothing here' })).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})

import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ScrollArea } from './scroll-area.js'

describe('ScrollArea', () => {
  it('exposes a focusable viewport with an accessible name', async () => {
    render(<ScrollArea aria-label="Visit history"><ul><li>Visit 1</li></ul></ScrollArea>)
    const viewport = screen.getByRole('region', { name: 'Visit history' })
    expect(viewport).toHaveAttribute('tabindex', '0')
    await userEvent.tab()
    expect(viewport).toHaveFocus()
  })

  it('renders its children', () => {
    render(<ScrollArea aria-label="List"><p>Content</p></ScrollArea>)
    expect(screen.getByText('Content')).toBeInTheDocument()
  })
})

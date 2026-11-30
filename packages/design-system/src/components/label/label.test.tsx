import { render, screen } from '@testing-library/react'
import { Label } from './label.js'

describe('Label', () => {
  it('renders a label element bound to its control', () => {
    render(<><Label htmlFor="name">Name</Label><input id="name" /></>)
    expect(screen.getByLabelText('Name')).toBeInTheDocument()
  })

  it('shows a hidden-from-AT required marker', () => {
    render(<Label required>Name</Label>)
    const marker = screen.getByText('*')
    expect(marker).toHaveAttribute('aria-hidden', 'true')
    expect(marker).toHaveClass('text-danger')
  })

  it('shows no marker when not required', () => {
    render(<Label>Name</Label>)
    expect(screen.queryByText('*')).not.toBeInTheDocument()
  })
})

import { render, screen } from '@testing-library/react'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './card.js'

describe('Card', () => {
  it('titles a card at the heading level its page needs', () => {
    render(<><CardTitle>Vitals</CardTitle><CardTitle headingLevel={4}>Medication</CardTitle></>)
    expect(screen.getByRole('heading', { level: 3, name: 'Vitals' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 4, name: 'Medication' })).toBeInTheDocument()
  })

  it('renders its parts', () => {
    render(
      <Card>
        <CardHeader><CardTitle>Anna Meyer</CardTitle><CardDescription>Next visit Monday</CardDescription></CardHeader>
        <CardContent>Body</CardContent>
        <CardFooter>Actions</CardFooter>
      </Card>,
    )
    expect(screen.getByText('Anna Meyer')).toBeInTheDocument()
    expect(screen.getByText('Next visit Monday')).toHaveClass('text-fg-muted')
    expect(screen.getByText('Body')).toBeInTheDocument()
  })

  it('separates the footer with a top border', () => {
    render(<Card><CardFooter>Actions</CardFooter></Card>)
    expect(screen.getByText('Actions')).toHaveClass('border-t', 'border-border')
  })

  it('is not interactive as a whole', () => {
    render(<Card data-testid="card" />)
    expect(screen.getByTestId('card')).not.toHaveAttribute('tabindex')
    expect(screen.getByTestId('card')).not.toHaveAttribute('role', 'button')
  })

  it('keeps long content inside the card: one shrinkable column and a wrapping footer', () => {
    const { container } = render(
      <Card>
        <CardFooter><button type="button">Termin verschieben</button><button type="button">Patientenakte öffnen</button></CardFooter>
      </Card>,
    )
    expect(container.querySelector('[data-slot=card]')).toHaveClass('grid-cols-1')
    expect(container.querySelector('[data-slot=card-footer]')).toHaveClass('flex-wrap')
  })
})

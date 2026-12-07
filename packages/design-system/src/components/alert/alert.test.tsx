import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Alert, AlertDescription, AlertTitle } from './alert.js'

describe('Alert', () => {
  it('renders title and description', () => {
    render(<Alert><AlertTitle>Unsaved changes</AlertTitle><AlertDescription>Save before leaving.</AlertDescription></Alert>)
    expect(screen.getByText('Unsaved changes')).toBeInTheDocument()
    expect(screen.getByText('Save before leaving.')).toBeInTheDocument()
  })

  it('has no live region by default, so it is not announced on every render', () => {
    render(<Alert variant="danger" data-testid="a">Problem</Alert>)
    expect(screen.getByTestId('a')).not.toHaveAttribute('role')
  })

  it.each(['danger', 'warning'] as const)('uses role="alert" for %s when live', (variant) => {
    render(<Alert variant={variant} live>Problem</Alert>)
    expect(screen.getByRole('alert')).toBeInTheDocument()
  })

  it.each(['info', 'success'] as const)('uses role="status" for %s when live', (variant) => {
    render(<Alert variant={variant} live>Done</Alert>)
    expect(screen.getByRole('status')).toBeInTheDocument()
  })

  it('applies the variant colors and hides the icon from assistive tech', () => {
    render(<Alert variant="success" data-testid="a">Done</Alert>)
    expect(screen.getByTestId('a')).toHaveClass('bg-success-soft', 'text-success-soft-fg')
    expect(screen.getByTestId('a').querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })

  it('colours info with the info tokens, not the brand colour', () => {
    render(<Alert data-testid="a">Heads up</Alert>)
    expect(screen.getByTestId('a')).toHaveClass('bg-info-soft', 'text-info-soft-fg')
    expect(screen.getByTestId('a')).not.toHaveClass('bg-primary-soft')
  })

  it('names its dismiss button, reachable by keyboard, and calls onDismiss', async () => {
    const onDismiss = vi.fn()
    render(<Alert onDismiss={onDismiss} dismissLabel="Hide tip">Tip</Alert>)
    await userEvent.tab()
    expect(screen.getByRole('button', { name: 'Hide tip' })).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await vi.waitFor(() => expect(onDismiss).toHaveBeenCalledTimes(1))
  })

  it('names the dismiss button "Dismiss" by default', () => {
    render(<Alert onDismiss={() => {}}>Tip</Alert>)
    expect(screen.getByRole('button', { name: 'Dismiss' })).toBeInTheDocument()
  })
})

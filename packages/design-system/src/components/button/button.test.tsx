import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Button, ButtonGroup, buttonVariants } from './button.js'

describe('Button', () => {
  it('gives only the primary variant the gradient', () => {
    render(<><Button>Primary</Button><Button variant="danger">Danger</Button><Button variant="secondary">Secondary</Button></>)
    expect(screen.getByRole('button', { name: 'Primary' })).toHaveClass('bg-linear-to-b', 'from-primary-hi', 'to-primary-hover')
    expect(screen.getByRole('button', { name: 'Danger' })).not.toHaveClass('bg-linear-to-b')
    expect(screen.getByRole('button', { name: 'Secondary' })).not.toHaveClass('bg-linear-to-b')
  })

  it.each(['primary', 'secondary', 'outline', 'ghost', 'danger'] as const)('presses down 1px when active: %s', (variant) => {
    expect(buttonVariants({ variant })).toContain('not-disabled:active:translate-y-px')
  })

  it('defaults to type="button" so it never submits a form by accident', () => {
    render(<Button>Save</Button>)
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('type', 'button')
  })

  it('keeps an explicit submit type', () => {
    render(<Button type="submit">Save</Button>)
    expect(screen.getByRole('button')).toHaveAttribute('type', 'submit')
  })

  it('disables and marks itself busy while loading, so it cannot be clicked twice', async () => {
    const onClick = vi.fn()
    render(<Button loading onClick={onClick}>Saving</Button>)
    const button = screen.getByRole('button')
    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('aria-busy', 'true')
    await userEvent.click(button)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('renders its child element with button styles when asChild is set', () => {
    render(<Button asChild><a href="/patients">Patients</a></Button>)
    const link = screen.getByRole('link', { name: 'Patients' })
    expect(link).toHaveAttribute('data-slot', 'button')
    expect(link).not.toHaveAttribute('type')
  })

  it('applies the variant classes', () => {
    render(<Button variant="danger">Delete</Button>)
    expect(screen.getByRole('button')).toHaveClass('bg-danger')
  })
})

describe('ButtonGroup', () => {
  it('exposes a labelled group', () => {
    render(<ButtonGroup aria-label="Calendar navigation"><Button>Today</Button></ButtonGroup>)
    expect(screen.getByRole('group', { name: 'Calendar navigation' })).toBeInTheDocument()
  })
})

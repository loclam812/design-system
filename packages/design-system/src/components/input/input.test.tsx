import { render, screen } from '@testing-library/react'
import { controlFocusClasses, Input, Textarea } from './input.js'

describe('Input', () => {
  it('carries the shared focus glow classes', () => {
    render(<><Input aria-label="Name" /><Textarea aria-label="Notes" /></>)
    const classes = controlFocusClasses.split(' ')
    expect(classes).toContain('focus-visible:shadow-[0_0_0_7px_var(--glow)]')
    expect(screen.getByLabelText('Name')).toHaveClass(...classes)
    expect(screen.getByLabelText('Notes')).toHaveClass(...classes)
  })

  it('passes aria-invalid through', () => {
    render(<Input aria-label="Name" aria-invalid />)
    expect(screen.getByLabelText('Name')).toBeInvalid()
  })

  it('can be disabled', () => {
    render(<Input aria-label="Name" disabled />)
    expect(screen.getByLabelText('Name')).toBeDisabled()
  })

  it('defaults to a text input at control height', () => {
    render(<Input aria-label="Name" />)
    expect(screen.getByLabelText('Name')).toHaveAttribute('type', 'text')
    expect(screen.getByLabelText('Name')).toHaveClass('h-control')
  })
})

describe('Textarea', () => {
  it('renders a multi-line field with invalid and disabled states', () => {
    render(<><Textarea aria-label="Notes" aria-invalid /><Textarea aria-label="Locked" disabled /></>)
    expect(screen.getByLabelText('Notes')).toBeInvalid()
    expect(screen.getByLabelText('Locked')).toBeDisabled()
  })
})

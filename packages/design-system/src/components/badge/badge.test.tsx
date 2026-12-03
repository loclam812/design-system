import { render, screen } from '@testing-library/react'
import { Badge } from './badge.js'

describe('Badge', () => {
  it('defaults to neutral', () => {
    render(<Badge>Draft</Badge>)
    expect(screen.getByText('Draft')).toHaveClass('bg-surface-3', 'text-fg')
  })

  it.each([
    ['primary', 'bg-primary-soft'],
    ['info', 'bg-info-soft'],
    ['success', 'bg-success-soft'],
    ['warning', 'bg-warning-soft'],
    ['danger', 'bg-danger-soft'],
  ] as const)('maps %s to its soft color', (variant, cls) => {
    render(<Badge variant={variant}>Status</Badge>)
    expect(screen.getByText('Status')).toHaveClass(cls)
  })

  it('shows a dot by default and hides it on request', () => {
    const { rerender } = render(<Badge>Status</Badge>)
    expect(screen.getByText('Status').querySelector('[data-slot="badge-dot"]')).not.toBeNull()
    rerender(<Badge dot={false}>Status</Badge>)
    expect(screen.getByText('Status').querySelector('[data-slot="badge-dot"]')).toBeNull()
  })
})

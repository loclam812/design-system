import { render, screen } from '@testing-library/react'
import { Progress } from './progress.js'

describe('Progress', () => {
  it('exposes its value to assistive tech', () => {
    render(<Progress aria-label="Uploading scan.pdf" value={40} />)
    const bar = screen.getByRole('progressbar', { name: 'Uploading scan.pdf' })
    expect(bar).toHaveAttribute('aria-valuenow', '40')
  })

  it('computes the bar width from max', () => {
    const { container } = render(<Progress aria-label="x" value={50} max={200} />)
    expect(container.querySelector('[data-slot=progress] > div')).toHaveStyle({ width: '25%' })
  })

  it('shows an indeterminate bar in motion when the value is null', () => {
    render(<Progress aria-label="Importing" value={null} />)
    const bar = screen.getByRole('progressbar', { name: 'Importing' })
    expect(bar).toHaveAttribute('data-state', 'indeterminate')
    expect(bar).not.toHaveAttribute('aria-valuenow')
    expect(bar.querySelector('[data-slot=progress-indicator]')).toHaveClass('animate-indeterminate')
  })
})

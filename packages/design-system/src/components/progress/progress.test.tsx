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

  it.each([[120, '100'], [-5, '0']])('clamps %s so the bar and its value agree', (value, now) => {
    render(<Progress aria-label="Import" value={value} />)
    const bar = screen.getByRole('progressbar', { name: 'Import' })
    expect(bar).toHaveAttribute('aria-valuenow', now)
    expect(bar).toHaveAttribute('data-state', now === '100' ? 'complete' : 'loading')
  })

  it('shows an indeterminate bar in motion when the value is null', () => {
    render(<Progress aria-label="Importing" value={null} />)
    const bar = screen.getByRole('progressbar', { name: 'Importing' })
    expect(bar).toHaveAttribute('data-state', 'indeterminate')
    expect(bar).not.toHaveAttribute('aria-valuenow')
    expect(bar.querySelector('[data-slot=progress-indicator]')).toHaveClass('animate-indeterminate')
  })

  it('runs the indeterminate bar toward the end of the line in right-to-left', () => {
    render(<Progress aria-label="Importing" value={null} />)
    expect(screen.getByRole('progressbar').querySelector('[data-slot=progress-indicator]')).toHaveClass(
      'rtl:animate-indeterminate-rtl',
      'rtl:motion-reduce:animate-none',
      'rtl:motion-reduce:-translate-x-3/4',
    )
  })
})

describe('Progress accessibility', () => {
  it('exposes the range from 0 to max and names what is progressing', () => {
    render(<Progress aria-label="Importing visits" value={3} max={12} />)
    const bar = screen.getByRole('progressbar', { name: 'Importing visits' })
    expect(bar).toHaveAttribute('aria-valuemin', '0')
    expect(bar).toHaveAttribute('aria-valuemax', '12')
    expect(bar).toHaveAttribute('aria-valuenow', '3')
  })
})

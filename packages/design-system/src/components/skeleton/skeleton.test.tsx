import { render, screen } from '@testing-library/react'
import { Skeleton } from './skeleton.js'

describe('Skeleton', () => {
  it('is hidden from assistive tech', () => {
    render(<Skeleton data-testid="s" />)
    expect(screen.getByTestId('s')).toHaveAttribute('aria-hidden', 'true')
  })

  it('animates, and stops under reduced motion', () => {
    render(<Skeleton data-testid="s" />)
    expect(screen.getByTestId('s')).toHaveClass('animate-pulse', 'motion-reduce:animate-none')
  })

  it('takes its size from className', () => {
    render(<Skeleton data-testid="s" className="h-4 w-40" />)
    expect(screen.getByTestId('s')).toHaveClass('h-4', 'w-40')
  })
})

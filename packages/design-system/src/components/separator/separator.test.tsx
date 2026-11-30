import { render, screen } from '@testing-library/react'
import { Separator } from './separator.js'

describe('Separator', () => {
  it('is a horizontal separator by default', () => {
    render(<Separator decorative={false} />)
    const sep = screen.getByRole('separator')
    expect(sep).toHaveAttribute('data-orientation', 'horizontal')
    expect(sep).toHaveClass('h-px', 'w-full')
  })

  it('supports vertical orientation', () => {
    render(<Separator orientation="vertical" decorative={false} />)
    const sep = screen.getByRole('separator')
    expect(sep).toHaveAttribute('aria-orientation', 'vertical')
    expect(sep).toHaveClass('w-px', 'h-4')
  })

  it('is decorative by default, so it is hidden from assistive tech', () => {
    render(<Separator data-testid="s" />)
    expect(screen.queryByRole('separator')).toBeNull()
  })
})

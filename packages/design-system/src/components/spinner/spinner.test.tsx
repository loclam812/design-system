import { render, screen } from '@testing-library/react'
import { Spinner } from './spinner.js'

describe('Spinner', () => {
  it('is hidden from assistive tech and announces nothing itself', () => {
    const { container } = render(<Spinner delay={0} />)
    expect(container.querySelector('[data-slot=spinner]')).toHaveAttribute('aria-hidden', 'true')
    expect(screen.queryByRole('status')).toBeNull()
  })
})

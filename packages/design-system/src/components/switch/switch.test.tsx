import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Switch } from './switch.js'

describe('Switch', () => {
  it('gives a pointer at least 24px of height to hit, while it draws 20px', () => {
    render(<Switch aria-label="Online booking" />)
    expect(screen.getByRole('switch')).toHaveClass('h-5', 'before:absolute', 'before:-inset-y-1')
  })

  it('has role switch and toggles', async () => {
    const onCheckedChange = vi.fn()
    render(<Switch aria-label="Online booking" onCheckedChange={onCheckedChange} />)
    const sw = screen.getByRole('switch', { name: 'Online booking' })
    expect(sw).toHaveAttribute('aria-checked', 'false')
    await userEvent.click(sw)
    expect(onCheckedChange).toHaveBeenCalledWith(true)
    expect(sw).toHaveAttribute('aria-checked', 'true')
  })

  it('does not toggle while disabled', async () => {
    const onCheckedChange = vi.fn()
    render(<Switch aria-label="Online booking" disabled onCheckedChange={onCheckedChange} />)
    await userEvent.click(screen.getByRole('switch'))
    expect(onCheckedChange).not.toHaveBeenCalled()
  })
})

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

describe('Switch while loading', () => {
  it('is busy and disabled for assistive tech, keeps focus and ignores Space and clicks', async () => {
    const onCheckedChange = vi.fn()
    render(<Switch aria-label="Online booking" loading onCheckedChange={onCheckedChange} />)
    const sw = screen.getByRole('switch', { name: 'Online booking' })
    expect(sw).toHaveAttribute('aria-busy', 'true')
    expect(sw).toHaveAttribute('aria-disabled', 'true')
    await userEvent.tab()
    expect(sw).toHaveFocus()
    await userEvent.keyboard(' ')
    await userEvent.click(sw)
    expect(onCheckedChange).not.toHaveBeenCalled()
    expect(sw).toHaveFocus()
  })

  it('toggles with Space and leaves the Tab order when disabled', async () => {
    const onCheckedChange = vi.fn()
    const { rerender } = render(<Switch aria-label="Online booking" onCheckedChange={onCheckedChange} />)
    await userEvent.tab()
    await userEvent.keyboard(' ')
    expect(onCheckedChange).toHaveBeenCalledWith(true)
    rerender(<Switch aria-label="Online booking" disabled />)
    expect(screen.getByRole('switch')).toBeDisabled()
  })
})

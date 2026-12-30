import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import FreeTime from './free-time'
import OpeningHours from './opening-hours'

describe('time field demos', () => {
  it('checks a free time on submit, then on every change', async () => {
    const user = userEvent.setup()
    render(<FreeTime />)
    const field = screen.getByRole('spinbutton', { name: /Reminder time/ })
    await user.click(screen.getByRole('button', { name: 'Save reminder' }))
    expect(screen.getByText('Enter a time like 07:45.')).toBeInTheDocument()
    expect(field).toHaveFocus()
    await user.type(field, '745')
    expect(field).not.toHaveAttribute('aria-invalid', 'true')
    await user.tab()
    expect(field).toHaveValue('07:45')
  })

  it('keeps opening hours inside the limits, the end after the start', async () => {
    const user = userEvent.setup()
    render(<OpeningHours />)
    const from = screen.getByRole('spinbutton', { name: /From/ })
    const to = screen.getByRole('spinbutton', { name: /To/ })
    await user.clear(from)
    await user.type(from, '5')
    await user.clear(to)
    await user.type(to, 'late')
    await user.click(screen.getByRole('button', { name: 'Save hours' }))
    expect(screen.getByText('Choose a time from 06:00 to 22:00.')).toBeInTheDocument()
    expect(screen.getByText('Enter a time like 18:00.')).toBeInTheDocument()
    expect(from).toHaveFocus()
    await user.clear(from)
    await user.type(from, '1900')
    await user.clear(to)
    await user.type(to, '1800')
    expect(screen.getByText('Choose a time after 19:00.')).toBeInTheDocument()
    await user.clear(from)
    await user.type(from, '800')
    expect(to).not.toHaveAttribute('aria-invalid', 'true')
    await user.keyboard('{Tab}')
    from.focus()
    await user.keyboard('{ArrowUp}')
    expect(from).toHaveValue('08:15')
  })
})

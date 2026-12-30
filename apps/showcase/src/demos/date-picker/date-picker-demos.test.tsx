import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import Basic from './basic'
import BlockPastDays from './block-past-days'
import CalendarOnly from './calendar-only'
import ClosedDays from './closed-days'
import DateOfBirth from './date-of-birth'
import InField from './in-field'

describe('date picker demos', () => {
  afterEach(() => vi.useRealTimers())

  it('in field opens its calendar on the first allowed month, whatever today is', async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date(2027, 2, 1, 12) })
    const user = userEvent.setup()
    render(<InField />)
    await user.click(screen.getByRole('button', { name: 'Open calendar Follow-up date' }))
    expect(screen.getByRole('grid', { name: 'January 2027' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /previous month/i })).toHaveAttribute('aria-disabled', 'true')
  })

  it.each([
    ['basic', Basic, 'Appointment date'],
    ['block past days', BlockPastDays, 'Appointment date'],
    ['date of birth', DateOfBirth, 'Date of birth'],
    ['closed days', ClosedDays, 'Delivery date'],
  ])('%s takes a typed date and tells the format', async (_, Demo, name) => {
    const user = userEvent.setup()
    render(<Demo />)
    const field = screen.getByRole('textbox', { name })
    expect(field).toHaveAccessibleDescription(/e\.g\. \d\d\/\d\d\/\d{4}/)
    await user.type(field, '24122026')
    await user.tab()
    expect(field).toHaveValue('24/12/2026')
  })

  it('checks the date on submit, then on every change, in the product words', async () => {
    const user = userEvent.setup()
    render(<InField />)
    const field = screen.getByRole('textbox', { name: /Follow-up date/ })
    const save = screen.getByRole('button', { name: 'Book follow-up' })
    await user.click(save)
    expect(screen.getByText('Enter the follow-up date.')).toBeInTheDocument()
    expect(field).toHaveFocus()
    await user.type(field, '31/02/2027')
    expect(screen.getByText('Enter a date like 18/03/2027.')).toBeInTheDocument()
    await user.clear(field)
    await user.type(field, '28/12/2026')
    expect(screen.getByText('Choose a date from 04/01/2027 to 31/12/2027.')).toBeInTheDocument()
    await user.clear(field)
    await user.type(field, '18/03/2027')
    await user.tab()
    expect(field).not.toHaveAttribute('aria-invalid', 'true')
  })

  it.each([
    ['block past days', BlockPastDays, 'Appointment date', 'Book', '19/11/2026', 'Choose a date from 20/11/2026.', '20/11/2026'],
    ['basic', Basic, 'Appointment date', 'Save', '31/02/2027', 'Enter a date like 18/03/2027.', '18/03/2027'],
    ['closed days', ClosedDays, 'Delivery date', 'Order', '21/11/2026', 'Choose a day from Monday to Friday.', '20/11/2026'],
    ['closed days', ClosedDays, 'Delivery date', 'Order', '01/11/2026', 'Choose a date from 02/11/2026.', '02/11/2026'],
    ['date of birth', DateOfBirth, 'Date of birth', 'Save', '24/12/1084', 'Choose a date from 01/01/1900.', '01/01/1900'],
    ['date of birth', DateOfBirth, 'Date of birth', 'Save', '01/01/2999', 'The date of birth cannot be in the future.', '24/12/1984'],
  ])('%s refuses a typed day it cannot take on submit, in the product words', async (_, Demo, name, action, outside, words, inside) => {
    const user = userEvent.setup()
    render(<Demo />)
    const field = screen.getByRole('textbox', { name: new RegExp(name) })
    await user.type(field, outside)
    expect(field).not.toHaveAttribute('aria-invalid', 'true')
    await user.click(screen.getByRole('button', { name: action }))
    expect(screen.getByText(words)).toBeInTheDocument()
    expect(field).toHaveAttribute('aria-invalid', 'true')
    expect(field).toHaveFocus()
    await user.clear(field)
    await user.type(field, inside)
    expect(field).not.toHaveAttribute('aria-invalid', 'true')
  })

  it('keeps a calendar-only field for a day nobody knows by heart', async () => {
    const user = userEvent.setup()
    render(<CalendarOnly />)
    await user.click(screen.getByRole('combobox', { name: /Next free vaccination day/ }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
  })
})

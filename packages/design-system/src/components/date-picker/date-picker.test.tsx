import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Field, FieldControl, FieldLabel, FieldMessage } from '../field/field.js'
import { DatePicker, toLocalDateString } from './date-picker.js'

const openRingWhenNothingInsideIsFocused = '[:where(body:not(:has([data-slot=popover-content]_:focus-visible)))_&]:data-[state=open]:ring-2'

beforeAll(() => {
  Element.prototype.scrollIntoView = vi.fn()
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
})

describe('DatePicker', () => {
  it('shows the placeholder without a value and the formatted date with one', () => {
    const { rerender } = render(<DatePicker aria-label="Date" locale="en-US" placeholder="Pick a date" />)
    expect(screen.getByRole('combobox', { name: 'Date' })).toHaveTextContent('Pick a date')
    rerender(<DatePicker aria-label="Date" locale="en-US" value={new Date(2026, 10, 20)} />)
    expect(screen.getByRole('combobox', { name: 'Date' })).toHaveTextContent('Nov 20, 2026')
  })

  it('names its calendar dialog from the placeholder', async () => {
    const user = userEvent.setup()
    render(<DatePicker aria-label="Besuchsdatum" placeholder="Datum wählen" />)
    await user.click(screen.getByRole('combobox', { name: 'Besuchsdatum' }))
    expect(screen.getByRole('dialog', { name: 'Datum wählen' })).toBeInTheDocument()
  })

  it('opens, reports the picked day and closes', async () => {
    const onValueChange = vi.fn()
    render(<DatePicker aria-label="Date" value={new Date(2026, 10, 3)} onValueChange={onValueChange} />)
    await userEvent.click(screen.getByRole('combobox', { name: 'Date' }))
    await userEvent.click(screen.getByRole('button', { name: /November 20th, 2026/ }))
    expect(onValueChange.mock.calls[0]?.[0]).toEqual(new Date(2026, 10, 20))
    expect(screen.queryByRole('grid')).not.toBeInTheDocument()
  })

  it('keeps the value when the selected day is clicked again', async () => {
    const onValueChange = vi.fn()
    render(<DatePicker aria-label="Date" value={new Date(2026, 10, 3)} onValueChange={onValueChange} />)
    await userEvent.click(screen.getByRole('combobox', { name: 'Date' }))
    await userEvent.click(screen.getByRole('button', { name: /November 3rd, 2026/ }))
    expect(onValueChange).not.toHaveBeenCalledWith(undefined)
    expect(onValueChange.mock.calls[0]?.[0]).toEqual(new Date(2026, 10, 3))
  })

  it('keeps the focus look on its trigger while open, until a part inside the popup shows focus', async () => {
    render(<DatePicker aria-label="Date" value={new Date(2026, 10, 3)} />)
    const trigger = screen.getByRole('combobox', { name: 'Date' })
    await userEvent.click(trigger)
    expect(trigger).toHaveAttribute('data-state', 'open')
    expect(trigger.className).toContain(openRingWhenNothingInsideIsFocused)
  })

  it('focuses the selected day when it opens', async () => {
    render(<DatePicker aria-label="Date" value={new Date(2026, 10, 3)} />)
    await userEvent.click(screen.getByRole('combobox', { name: 'Date' }))
    expect(screen.getByRole('button', { name: /November 3rd, 2026/ })).toHaveFocus()
  })

  it('forwards calendarProps, so days can be blocked', async () => {
    render(
      <DatePicker
        aria-label="Date"
        value={new Date(2026, 10, 20)}
        calendarProps={{ disabled: { before: new Date(2026, 10, 15) } }}
      />,
    )
    await userEvent.click(screen.getByRole('combobox', { name: 'Date' }))
    expect(screen.getByRole('button', { name: /November 10th, 2026/ })).toBeDisabled()
    expect(screen.getByRole('button', { name: /November 16th, 2026/ })).toBeEnabled()
  })

  it('does not open when disabled', async () => {
    render(<DatePicker aria-label="Date" disabled />)
    await userEvent.click(screen.getByRole('combobox', { name: 'Date' }))
    expect(screen.queryByRole('grid')).not.toBeInTheDocument()
  })

  it('wires up inside Field and announces the value with the label', () => {
    render(
      <Field error="Pick a date" required>
        <FieldLabel>Appointment date</FieldLabel>
        <FieldControl>
          <DatePicker locale="en-US" value={new Date(2026, 10, 20)} />
        </FieldControl>
        <FieldMessage />
      </Field>,
    )
    const trigger = screen.getByRole('combobox', { name: /Appointment date/ })
    expect(trigger).toHaveTextContent('Nov 20, 2026')
    expect(trigger).toHaveAttribute('id')
    expect(trigger).toHaveAttribute('aria-describedby')
    expect(trigger).toHaveAttribute('aria-invalid', 'true')
    expect(trigger).toHaveAttribute('aria-required', 'true')
  })
})

describe('toLocalDateString', () => {
  it('uses local parts, so the day never shifts with the time zone', () => {
    expect(toLocalDateString(new Date(2026, 10, 20))).toBe('2026-11-20')
    expect(toLocalDateString(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05')
  })

  it('uncontrolled: shows defaultValue, updates the trigger on pick and submits it', async () => {
    const { container } = render(
      <DatePicker aria-label="Date" locale="en-US" name="visit" defaultValue={new Date(2026, 10, 3)} />,
    )
    const trigger = screen.getByRole('combobox', { name: 'Date' })
    expect(trigger).toHaveTextContent('Nov 3, 2026')
    expect(container.querySelector('input[name="visit"]')).toHaveValue('2026-11-03')
    await userEvent.click(trigger)
    await userEvent.click(screen.getByRole('button', { name: /November 20th, 2026/ }))
    expect(trigger).toHaveTextContent('Nov 20, 2026')
    expect(container.querySelector('input[name="visit"]')).toHaveValue('2026-11-20')
  })

  it('renders no hidden input without name and an empty one without a value', () => {
    const { container, rerender } = render(<DatePicker aria-label="Date" />)
    expect(container.querySelector('input')).toBeNull()
    rerender(<DatePicker aria-label="Date" name="visit" />)
    expect(container.querySelector('input[name="visit"]')).toHaveValue('')
  })

  it('controlled: ignores internal state, and value={null} shows the placeholder and clears', async () => {
    const { rerender } = render(
      <DatePicker aria-label="Date" locale="en-US" value={new Date(2026, 10, 3)} onValueChange={vi.fn()} />,
    )
    const trigger = screen.getByRole('combobox', { name: 'Date' })
    await userEvent.click(trigger)
    await userEvent.click(screen.getByRole('button', { name: /November 20th, 2026/ }))
    expect(trigger).toHaveTextContent('Nov 3, 2026')
    rerender(<DatePicker aria-label="Date" locale="en-US" value={null} />)
    expect(trigger).toHaveTextContent('Pick a date')
  })

  it('stays uncontrolled when a wrapper forwards value={undefined}', async () => {
    const { container } = render(
      <DatePicker
        aria-label="Date"
        locale="en-US"
        name="visit"
        value={undefined}
        defaultValue={new Date(2026, 10, 3)}
      />,
    )
    const trigger = screen.getByRole('combobox', { name: 'Date' })
    await userEvent.click(trigger)
    await userEvent.click(screen.getByRole('button', { name: /November 20th, 2026/ }))
    expect(trigger).toHaveTextContent('Nov 20, 2026')
    expect(container.querySelector('input[name="visit"]')).toHaveValue('2026-11-20')
  })
})

describe('DatePicker keyboard', () => {
  it('opens with Enter, exposes the open state and returns focus to the trigger on Escape', async () => {
    const user = userEvent.setup()
    render(<DatePicker aria-label="Date" value={new Date(2026, 10, 3)} />)
    const trigger = screen.getByRole('combobox', { name: 'Date' })
    expect(trigger).toHaveAttribute('aria-haspopup', 'dialog')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await user.tab()
    await user.keyboard('{Enter}')
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    await user.keyboard('{Escape}')
    expect(trigger).toHaveFocus()
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
  })
})

import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { DirectionProvider } from '../../lib/direction.js'
import { Dialog, DialogContent, DialogTitle } from '../dialog/dialog.js'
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

describe('DatePicker calendar only (typed={false})', () => {
  it('shows the placeholder without a value and the formatted date with one', () => {
    const { rerender } = render(<DatePicker typed={false} aria-label="Date" locale="en-US" placeholder="Pick a date" />)
    expect(screen.getByRole('combobox', { name: 'Date' })).toHaveTextContent('Pick a date')
    rerender(<DatePicker typed={false} aria-label="Date" locale="en-US" value={new Date(2026, 10, 20)} />)
    expect(screen.getByRole('combobox', { name: 'Date' })).toHaveTextContent('Nov 20, 2026')
  })

  it('names its calendar dialog from the placeholder when the field has no name', async () => {
    const user = userEvent.setup()
    render(<DatePicker typed={false} placeholder="Datum wählen" />)
    await user.click(screen.getByRole('combobox'))
    expect(screen.getByRole('dialog', { name: 'Datum wählen' })).toBeInTheDocument()
  })

  it('opens, reports the picked day and closes', async () => {
    const onValueChange = vi.fn()
    render(<DatePicker typed={false} aria-label="Date" value={new Date(2026, 10, 3)} onValueChange={onValueChange} />)
    await userEvent.click(screen.getByRole('combobox', { name: 'Date' }))
    await userEvent.click(screen.getByRole('button', { name: /November 20, 2026/ }))
    expect(onValueChange.mock.calls[0]?.[0]).toEqual(new Date(2026, 10, 20))
    expect(screen.queryByRole('grid')).not.toBeInTheDocument()
  })

  it('keeps the value when the selected day is clicked again', async () => {
    const onValueChange = vi.fn()
    render(<DatePicker typed={false} aria-label="Date" value={new Date(2026, 10, 3)} onValueChange={onValueChange} />)
    await userEvent.click(screen.getByRole('combobox', { name: 'Date' }))
    await userEvent.click(screen.getByRole('button', { name: /November 3, 2026/ }))
    expect(onValueChange).not.toHaveBeenCalledWith(undefined)
    expect(onValueChange.mock.calls[0]?.[0]).toEqual(new Date(2026, 10, 3))
  })

  it('keeps the focus look on its trigger while open, until a part inside the popup shows focus', async () => {
    render(<DatePicker typed={false} aria-label="Date" value={new Date(2026, 10, 3)} />)
    const trigger = screen.getByRole('combobox', { name: 'Date' })
    await userEvent.click(trigger)
    expect(trigger).toHaveAttribute('data-state', 'open')
    expect(trigger.className).toContain(openRingWhenNothingInsideIsFocused)
  })

  it('focuses the selected day when it opens', async () => {
    render(<DatePicker typed={false} aria-label="Date" value={new Date(2026, 10, 3)} />)
    await userEvent.click(screen.getByRole('combobox', { name: 'Date' }))
    expect(screen.getByRole('button', { name: /November 3, 2026/ })).toHaveFocus()
  })

  it('forwards calendarProps, so days can be blocked', async () => {
    render(
      <DatePicker
        typed={false}
        aria-label="Date"
        value={new Date(2026, 10, 20)}
        calendarProps={{ disabled: { before: new Date(2026, 10, 15) } }}
      />,
    )
    await userEvent.click(screen.getByRole('combobox', { name: 'Date' }))
    expect(screen.getByRole('button', { name: /November 10, 2026/ })).toBeDisabled()
    expect(screen.getByRole('button', { name: /November 16, 2026/ })).toBeEnabled()
  })

  it('does not open when disabled', async () => {
    render(<DatePicker typed={false} aria-label="Date" disabled />)
    await userEvent.click(screen.getByRole('combobox', { name: 'Date' }))
    expect(screen.queryByRole('grid')).not.toBeInTheDocument()
  })

  it('wires up inside Field and announces the value with the label', () => {
    render(
      <Field error="Pick a date" required>
        <FieldLabel>Appointment date</FieldLabel>
        <FieldControl>
          <DatePicker typed={false} locale="en-US" value={new Date(2026, 10, 20)} />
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
    const early = new Date(2000, 0, 1)
    early.setFullYear(26, 11, 24)
    expect(toLocalDateString(early)).toBe('0026-12-24')
  })

  it('uncontrolled: shows defaultValue, updates the trigger on pick and submits it', async () => {
    const { container } = render(
      <DatePicker typed={false} aria-label="Date" locale="en-US" name="visit" defaultValue={new Date(2026, 10, 3)} />,
    )
    const trigger = screen.getByRole('combobox', { name: 'Date' })
    expect(trigger).toHaveTextContent('Nov 3, 2026')
    expect(container.querySelector('input[name="visit"]')).toHaveValue('2026-11-03')
    await userEvent.click(trigger)
    await userEvent.click(screen.getByRole('button', { name: /November 20, 2026/ }))
    expect(trigger).toHaveTextContent('Nov 20, 2026')
    expect(container.querySelector('input[name="visit"]')).toHaveValue('2026-11-20')
  })

  it('renders no hidden input without name and an empty one without a value', () => {
    const { container, rerender } = render(<DatePicker typed={false} aria-label="Date" />)
    expect(container.querySelector('input')).toBeNull()
    rerender(<DatePicker typed={false} aria-label="Date" name="visit" />)
    expect(container.querySelector('input[name="visit"]')).toHaveValue('')
  })

  it('controlled: ignores internal state, and value={null} shows the placeholder and clears', async () => {
    const { rerender } = render(
      <DatePicker typed={false} aria-label="Date" locale="en-US" value={new Date(2026, 10, 3)} onValueChange={vi.fn()} />,
    )
    const trigger = screen.getByRole('combobox', { name: 'Date' })
    await userEvent.click(trigger)
    await userEvent.click(screen.getByRole('button', { name: /November 20, 2026/ }))
    expect(trigger).toHaveTextContent('Nov 3, 2026')
    rerender(<DatePicker typed={false} aria-label="Date" locale="en-US" value={null} />)
    expect(trigger).toHaveTextContent('Pick a date')
  })

  it('stays uncontrolled when a wrapper forwards value={undefined}', async () => {
    const { container } = render(
      <DatePicker
        typed={false}
        aria-label="Date"
        locale="en-US"
        name="visit"
        value={undefined}
        defaultValue={new Date(2026, 10, 3)}
      />,
    )
    const trigger = screen.getByRole('combobox', { name: 'Date' })
    await userEvent.click(trigger)
    await userEvent.click(screen.getByRole('button', { name: /November 20, 2026/ }))
    expect(trigger).toHaveTextContent('Nov 20, 2026')
    expect(container.querySelector('input[name="visit"]')).toHaveValue('2026-11-20')
  })
})

describe('DatePicker calendar only keyboard', () => {
  it('opens with Enter, exposes the open state and returns focus to the trigger on Escape', async () => {
    const user = userEvent.setup()
    render(<DatePicker typed={false} aria-label="Date" value={new Date(2026, 10, 3)} />)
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

function Controlled({ onChange, initial = null, ...props }: { onChange?: (date: Date | null) => void; initial?: Date | null; max?: Date }) {
  const [date, setDate] = useState<Date | null>(initial)
  return (
    <DatePicker
      aria-label="Date"
      locale="de-DE"
      name="visit"
      {...props}
      value={date}
      onValueChange={(next) => {
        setDate(next)
        onChange?.(next)
      }}
    />
  )
}

const field = () => screen.getByRole('textbox', { name: 'Date' })
const openButton = () => screen.getByRole('button', { name: 'Open calendar Date' })
const calendarDialog = () => screen.queryByRole('dialog', { name: 'Date' })
const hidden = () => document.querySelector('input[name="visit"]')
const lastReported = (spy: ReturnType<typeof vi.fn>) => spy.mock.lastCall?.[0] as Date | null
const notADate = (spy: ReturnType<typeof vi.fn>) => Number.isNaN(lastReported(spy)?.getTime())

describe('DatePicker typed field', () => {
  it('is a numeric text field with the format as placeholder and a calendar button', () => {
    const { rerender } = render(<DatePicker aria-label="Date" locale="de-DE" />)
    expect(field()).toHaveAttribute('inputmode', 'numeric')
    expect(field()).toHaveAttribute('placeholder', 'dd.mm.yyyy')
    expect(field()).toHaveClass('tabular-nums')
    expect(openButton()).toHaveAttribute('aria-haspopup', 'dialog')
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
    rerender(<DatePicker aria-label="Date" locale="en-US" placeholder="Month first" />)
    expect(field()).toHaveAttribute('placeholder', 'Month first')
  })

  it('takes translated names for the button and, when the field has no name, the popup', async () => {
    render(<DatePicker labels={{ openCalendar: 'Kalender öffnen', calendar: 'Datum wählen' }} />)
    await userEvent.click(screen.getByRole('button', { name: 'Kalender öffnen' }))
    expect(screen.getByRole('dialog', { name: 'Datum wählen' })).toBeInTheDocument()
  })

  it('keeps the digits left to right in right-to-left', () => {
    render(
      <DirectionProvider dir="rtl">
        <DatePicker aria-label="Date" />
      </DirectionProvider>,
    )
    expect(field()).toHaveAttribute('dir', 'ltr')
    expect(field()).toHaveClass('text-end')
  })

  it('empty: stays empty through focus and leaving, and reports nothing', async () => {
    const onChange = vi.fn()
    render(<Controlled onChange={onChange} />)
    await userEvent.tab()
    expect(field()).toHaveFocus()
    await userEvent.tab()
    expect(field()).toHaveValue('')
    expect(onChange).not.toHaveBeenCalled()
    expect(hidden()).toHaveValue('')
  })

  it('reports what the text reads as on every change of the reading, without rewriting it', async () => {
    const onChange = vi.fn()
    render(<Controlled onChange={onChange} />)
    await userEvent.type(field(), '3.2.2')
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(notADate(onChange)).toBe(true)
    await userEvent.type(field(), '026')
    expect(field()).toHaveValue('3.2.2026')
    expect(lastReported(onChange)).toEqual(new Date(2026, 1, 3))
  })

  it.each(['{Tab}', '{Enter}'])('a date: %s rewrites the text', async (key) => {
    render(<Controlled />)
    await userEvent.type(field(), '3.2.2026')
    await userEvent.keyboard(key)
    expect(field()).toHaveValue('03.02.2026')
    expect(hidden()).toHaveValue('2026-02-03')
  })

  it('accepts a pasted date and digits alone', async () => {
    const onChange = vi.fn()
    render(<Controlled onChange={onChange} />)
    await userEvent.click(field())
    await userEvent.paste('24121984')
    expect(lastReported(onChange)).toEqual(new Date(1984, 11, 24))
    await userEvent.tab()
    expect(field()).toHaveValue('24.12.1984')
  })

  it.each(['{Tab}', '{Enter}'])('not a date: %s keeps the text, and the form gets it', async (key) => {
    const onChange = vi.fn()
    render(<Controlled onChange={onChange} />)
    await userEvent.type(field(), '31.02.1984')
    await userEvent.keyboard(key)
    expect(field()).toHaveValue('31.02.1984')
    expect(notADate(onChange)).toBe(true)
    expect(hidden()).toHaveValue('31.02.1984')
  })

  it('deleting the text reports no date', async () => {
    const onChange = vi.fn()
    render(<Controlled onChange={onChange} initial={new Date(2026, 1, 3)} />)
    await userEvent.clear(field())
    await userEvent.tab()
    expect(field()).toHaveValue('')
    expect(lastReported(onChange)).toBeNull()
    expect(hidden()).toHaveValue('')
  })

  it('does not read a text nobody changed: 1940 stays 1940', async () => {
    const onChange = vi.fn()
    render(<DatePicker aria-label="Date" locale="de-DE" defaultValue={new Date(1940, 11, 24)} onValueChange={onChange} />)
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    await userEvent.tab()
    expect(field()).toHaveValue('24.12.1940')
    expect(onChange).not.toHaveBeenCalled()
  })

  it('reads a two-digit year as before max and writes four digits', async () => {
    const onChange = vi.fn()
    render(<Controlled onChange={onChange} max={new Date(2026, 11, 29)} />)
    await userEvent.type(field(), '24.12.40{Tab}')
    expect(field()).toHaveValue('24.12.1940')
    expect(lastReported(onChange)).toEqual(new Date(1940, 11, 24))
  })

  it('reports a typed date outside the limits as that date', async () => {
    const onChange = vi.fn()
    render(<DatePicker aria-label="Date" locale="de-DE" min={new Date(2024, 0, 1)} onValueChange={onChange} />)
    await userEvent.type(field(), '03.01.2020{Tab}')
    expect(field()).toHaveValue('03.01.2020')
    expect(lastReported(onChange)).toEqual(new Date(2020, 0, 3))
  })

  it('Enter submits the surrounding form, with the date', async () => {
    const submit = vi.fn((data: FormData) => data.get('visit'))
    render(
      <form
        onSubmit={(event) => {
          event.preventDefault()
          submit(new FormData(event.currentTarget))
        }}
      >
        <DatePicker aria-label="Date" locale="de-DE" name="visit" />
        <button type="submit">Save</button>
      </form>,
    )
    await userEvent.type(field(), '3.2.2026{Enter}')
    expect(submit).toHaveReturnedWith('2026-02-03')
    expect(field()).toHaveValue('03.02.2026')
  })

  it('still calls the input handlers of the product', async () => {
    const handlers = { onBlur: vi.fn(), onKeyDown: vi.fn() }
    render(<DatePicker aria-label="Date" {...handlers} />)
    await userEvent.type(field(), '1')
    await userEvent.tab()
    expect(handlers.onKeyDown).toHaveBeenCalled()
    expect(handlers.onBlur).toHaveBeenCalled()
  })
})

describe('DatePicker names of the button and the popup', () => {
  it('adds the Field label to the calendar button and names the popup like the field', async () => {
    const user = userEvent.setup()
    render(
      <>
        <Field><FieldLabel>Start</FieldLabel><FieldControl><DatePicker locale="en-GB" /></FieldControl></Field>
        <Field><FieldLabel>End</FieldLabel><FieldControl><DatePicker locale="en-GB" /></FieldControl></Field>
      </>,
    )
    expect(screen.getByRole('button', { name: 'Open calendar Start' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Open calendar End' }))
    expect(screen.getByRole('dialog', { name: 'End' })).toBeInTheDocument()
  })

  it('takes the name from aria-label, in the words the product gives', async () => {
    const user = userEvent.setup()
    render(<DatePicker aria-label="Geburtsdatum" locale="de-DE" labels={{ openCalendar: 'Kalender öffnen' }} />)
    await user.click(screen.getByRole('button', { name: 'Kalender öffnen Geburtsdatum' }))
    expect(screen.getByRole('dialog', { name: 'Geburtsdatum' })).toBeInTheDocument()
  })

  it('names the popup of the calendar-only field like the field', async () => {
    const user = userEvent.setup()
    render(<Field><FieldLabel>Day</FieldLabel><FieldControl><DatePicker typed={false} /></FieldControl></Field>)
    await user.click(screen.getByRole('combobox', { name: 'Day' }))
    expect(screen.getByRole('dialog', { name: 'Day' })).toBeInTheDocument()
  })
})

describe('DatePicker typed field, set from outside', () => {
  const props = { 'aria-label': 'Date', locale: 'de-DE', name: 'visit' }

  it('replaces the text with another date and empties it with null', () => {
    const { rerender } = render(<DatePicker {...props} value={null} />)
    rerender(<DatePicker {...props} value={new Date(2026, 1, 3)} />)
    expect(field()).toHaveValue('03.02.2026')
    expect(hidden()).toHaveValue('2026-02-03')
    rerender(<DatePicker {...props} value={null} />)
    expect(field()).toHaveValue('')
  })

  it('leaves the typed text for the date it reads as and for an invalid Date', async () => {
    const { rerender } = render(<DatePicker {...props} value={null} />)
    await userEvent.type(field(), '3.2.2026')
    rerender(<DatePicker {...props} value={new Date(2026, 1, 3)} />)
    expect(field()).toHaveValue('3.2.2026')
    rerender(<DatePicker {...props} value={new Date(Number.NaN)} />)
    expect(field()).toHaveValue('3.2.2026')
  })

  it('keeps the typing when the product stores dates only', async () => {
    render(<DatePicker {...props} value={new Date(2026, 1, 3)} onValueChange={vi.fn()} />)
    await userEvent.clear(field())
    await userEvent.type(field(), '24.1')
    expect(field()).toHaveValue('24.1')
  })

  it('shows the value again when the product refuses a pick', async () => {
    render(<DatePicker {...props} value={new Date(2026, 1, 3)} onValueChange={vi.fn()} />)
    await userEvent.click(openButton())
    await userEvent.click(screen.getByRole('button', { name: /February 20, 2026/ }))
    expect(field()).toHaveValue('03.02.2026')
  })

  it('rewrites the date when the locale changes', () => {
    const { rerender } = render(<DatePicker {...props} value={new Date(2026, 1, 3)} />)
    rerender(<DatePicker {...props} locale="en-US" value={new Date(2026, 1, 3)} />)
    expect(field()).toHaveValue('02/03/2026')
  })
})

describe('DatePicker typed field, calendar', () => {
  it('opens on the typed date, and a pick writes it and returns focus to the field', async () => {
    const onChange = vi.fn()
    render(<Controlled onChange={onChange} />)
    await userEvent.type(field(), '3.2.2026')
    await userEvent.click(openButton())
    expect(screen.getByRole('button', { name: /February 3, 2026/ })).toHaveFocus()
    await userEvent.click(screen.getByRole('button', { name: /February 20, 2026/ }))
    expect(calendarDialog()).not.toBeInTheDocument()
    await vi.waitFor(() => expect(field()).toHaveFocus())
    expect(field()).toHaveValue('20.02.2026')
    expect(lastReported(onChange)).toEqual(new Date(2026, 1, 20))
    expect(hidden()).toHaveValue('2026-02-20')
  })

  it('opens with Alt+ArrowDown and Escape returns to the field with the value as before', async () => {
    const onChange = vi.fn()
    render(<Controlled onChange={onChange} initial={new Date(2026, 1, 3)} />)
    await userEvent.tab()
    await userEvent.keyboard('{Alt>}{ArrowDown}{/Alt}')
    expect(calendarDialog()).toBeInTheDocument()
    await userEvent.keyboard('{ArrowRight}{Escape}')
    expect(calendarDialog()).not.toBeInTheDocument()
    await vi.waitFor(() => expect(field()).toHaveFocus())
    expect(field()).toHaveValue('03.02.2026')
    expect(onChange).not.toHaveBeenCalled()
  })

  it('picks with the keyboard from the button', async () => {
    render(<Controlled initial={new Date(2026, 1, 3)} />)
    await userEvent.tab()
    await userEvent.tab()
    expect(openButton()).toHaveFocus()
    await userEvent.keyboard('{Enter}{ArrowRight}{Enter}')
    await vi.waitFor(() => expect(field()).toHaveFocus())
    expect(field()).toHaveValue('04.02.2026')
  })

  it('returns to the field on a press outside, unless the press went to another control', async () => {
    render(
      <>
        <Controlled />
        <p>Elsewhere</p>
        <input aria-label="Other" />
      </>,
    )
    await userEvent.click(openButton())
    await userEvent.click(screen.getByText('Elsewhere'))
    expect(calendarDialog()).not.toBeInTheDocument()
    await vi.waitFor(() => expect(field()).toHaveFocus())
    await userEvent.click(openButton())
    await userEvent.click(screen.getByRole('textbox', { name: 'Other' }))
    await act(() => new Promise((resolve) => setTimeout(resolve, 0)))
    expect(screen.getByRole('textbox', { name: 'Other' })).toHaveFocus()
  })

  it('without a date opens on the month the product set, else on today', async () => {
    const { unmount } = render(<DatePicker aria-label="Date" calendarProps={{ defaultMonth: new Date(1990, 4, 1) }} />)
    await userEvent.click(openButton())
    expect(screen.getByRole('grid', { name: 'May 1990' })).toBeInTheDocument()
    unmount()
    render(<DatePicker aria-label="Date" />)
    await userEvent.click(openButton())
    expect(screen.getByRole('button', { name: /^Today, / })).toBeInTheDocument()
  })

  it('prefers the typed date to the month the product set', async () => {
    render(<DatePicker aria-label="Date" locale="de-DE" calendarProps={{ defaultMonth: new Date(1990, 4, 1) }} />)
    await userEvent.type(field(), '3.2.2026')
    await userEvent.click(openButton())
    expect(screen.getByRole('grid', { name: 'February 2026' })).toBeInTheDocument()
  })

  it('closes the days outside min and max and does not page past them', async () => {
    render(<DatePicker aria-label="Date" defaultValue={new Date(2026, 1, 10)} min={new Date(2026, 1, 5)} max={new Date(2026, 1, 20)} />)
    await userEvent.click(openButton())
    expect(screen.getByRole('button', { name: /February 4, 2026/ })).toBeDisabled()
    expect(screen.getByRole('button', { name: /February 5, 2026/ })).toBeEnabled()
    expect(screen.getByRole('button', { name: /February 20, 2026/ })).toBeEnabled()
    expect(screen.getByRole('button', { name: /February 21, 2026/ })).toBeDisabled()
    expect(screen.getByRole('button', { name: /previous month/i })).toHaveAttribute('aria-disabled', 'true')
    expect(screen.getByRole('button', { name: /next month/i })).toHaveAttribute('aria-disabled', 'true')
  })

  it('keeps min and max beside closed days of the product, whose month bounds win', async () => {
    render(
      <DatePicker
        aria-label="Date"
        defaultValue={new Date(2026, 1, 10)}
        min={new Date(2026, 1, 5)}
        calendarProps={{ disabled: { dayOfWeek: [0] }, startMonth: new Date(2025, 0, 1) }}
      />,
    )
    await userEvent.click(openButton())
    expect(screen.getByRole('button', { name: /February 4, 2026/ })).toBeDisabled()
    expect(screen.getByRole('button', { name: /February 8, 2026/ })).toBeDisabled()
    expect(screen.getByRole('button', { name: /previous month/i })).not.toHaveAttribute('aria-disabled')
  })
})

describe('DatePicker typed field, states', () => {
  it('disabled: the field and the button are disabled and nothing is sent', () => {
    render(<DatePicker aria-label="Date" name="visit" disabled defaultValue={new Date(2026, 1, 3)} />)
    expect(field()).toBeDisabled()
    expect(openButton()).toBeDisabled()
    expect(hidden()).toBeDisabled()
  })

  it('read-only: the field is read-only, without a button or Alt+ArrowDown', async () => {
    render(<DatePicker aria-label="Date" readOnly defaultValue={new Date(2026, 1, 3)} />)
    expect(field()).toHaveAttribute('readonly')
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    await userEvent.tab()
    await userEvent.keyboard('{Alt>}{ArrowDown}{/Alt}')
    expect(calendarDialog()).not.toBeInTheDocument()
  })

  it('is labelled, described and marked by its Field', () => {
    render(
      <Field error="Enter a date like 24.12.1984" required>
        <FieldLabel>Date of birth</FieldLabel>
        <FieldControl>
          <DatePicker locale="de-DE" />
        </FieldControl>
        <FieldMessage />
      </Field>,
    )
    const input = screen.getByRole('textbox', { name: /Date of birth/ })
    expect(input).toHaveAccessibleDescription('Enter a date like 24.12.1984')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAttribute('aria-required', 'true')
  })

  it('takes disabled from its Field', () => {
    render(
      <Field disabled>
        <FieldLabel>Date</FieldLabel>
        <FieldControl>
          <DatePicker />
        </FieldControl>
      </Field>,
    )
    expect(field()).toBeDisabled()
    expect(openButton()).toBeDisabled()
  })
})

describe('DatePicker typed field, a product with its own rules', () => {
  function StoresNoon() {
    const [date, setDate] = useState<Date | null>(null)
    return (
      <DatePicker
        aria-label="Date"
        locale="de-DE"
        value={date}
        onValueChange={(next) => setDate(next && !Number.isNaN(next.getTime()) ? new Date(new Date(next).setHours(12)) : next)}
      />
    )
  }

  it.each(['3.2.2026', '24121984'])('a value with a time of day does not rewrite %s while it is typed', async (text) => {
    render(<StoresNoon />)
    await userEvent.type(field(), text)
    expect(field()).toHaveValue(text)
  })

  const held = new Date(2026, 5, 1)

  it.each(['{Tab}', '{Enter}'])('a refused typed date: %s writes the value back', async (key) => {
    render(<DatePicker aria-label="Date" locale="de-DE" name="visit" value={held} onValueChange={vi.fn()} />)
    await userEvent.clear(field())
    await userEvent.type(field(), '3.2.2027')
    await userEvent.keyboard(key)
    expect(field()).toHaveValue('01.06.2026')
    expect(hidden()).toHaveValue('2026-06-01')
  })

  it('a refused typed date in a field held empty is emptied, and text that is not a date stays', async () => {
    render(<DatePicker aria-label="Date" locale="de-DE" name="visit" value={null} onValueChange={vi.fn()} />)
    await userEvent.type(field(), '3.2.2027{Tab}')
    expect(field()).toHaveValue('')
    expect(hidden()).toHaveValue('')
    await userEvent.type(field(), '31.02.2027{Tab}')
    expect(field()).toHaveValue('31.02.2027')
  })

  it('keeps a typed date while the product holds an invalid Date', async () => {
    render(<DatePicker aria-label="Date" locale="de-DE" value={new Date(Number.NaN)} onValueChange={vi.fn()} />)
    await userEvent.type(field(), '3.2.2027{Tab}')
    expect(field()).toHaveValue('03.02.2027')
  })
})

describe('DatePicker typed field, focus after a press outside', () => {
  it('returns to the field from blank space of a Dialog', async () => {
    render(
      <Dialog open>
        <DialogContent aria-describedby={undefined}>
          <DialogTitle>Visit</DialogTitle>
          <p>Elsewhere</p>
          <DatePicker aria-label="Date" />
        </DialogContent>
      </Dialog>,
    )
    await userEvent.click(openButton())
    await userEvent.click(screen.getByText('Elsewhere'))
    expect(calendarDialog()).not.toBeInTheDocument()
    await vi.waitFor(() => expect(field()).toHaveFocus())
  })

  it('returns to the field from blank space of a focusable main', async () => {
    render(
      <main tabIndex={-1}>
        <p>Elsewhere</p>
        <DatePicker aria-label="Date" />
      </main>,
    )
    await userEvent.click(openButton())
    await userEvent.click(screen.getByText('Elsewhere'))
    await vi.waitFor(() => expect(field()).toHaveFocus())
  })
})

describe('DatePicker typed field, open calendar and a locked field', () => {
  it.each([{ disabled: true }, { readOnly: true }])('does not reopen after %j is lifted', async (lock) => {
    const { rerender } = render(<DatePicker aria-label="Date" />)
    await userEvent.click(openButton())
    rerender(<DatePicker aria-label="Date" {...lock} />)
    expect(calendarDialog()).not.toBeInTheDocument()
    rerender(<DatePicker aria-label="Date" />)
    expect(calendarDialog()).not.toBeInTheDocument()
  })
})

describe('DatePicker typed field, rendered on a server', () => {
  async function hydrate(element: React.ReactElement) {
    const container = document.body.appendChild(document.createElement('div'))
    container.innerHTML = renderToString(element)
    const server = container.querySelector('input')!
    const sent = { placeholder: server.getAttribute('placeholder'), value: server.getAttribute('value') }
    const onRecoverableError = vi.fn()
    const root = await act(async () => hydrateRoot(container, element, { onRecoverableError }))
    const shown = { placeholder: server.getAttribute('placeholder'), value: server.value }
    act(() => root.unmount())
    container.remove()
    expect(onRecoverableError).not.toHaveBeenCalled()
    return { sent, shown }
  }

  it('without locale sends nothing in the runtime locale and shows its format after mount', async () => {
    const { sent, shown } = await hydrate(<DatePicker aria-label="Date" defaultValue={new Date(2026, 1, 3)} />)
    expect(sent).toEqual({ placeholder: null, value: '' })
    expect(shown.placeholder).toMatch(/yyyy/)
    expect(shown.value).toMatch(/2026/)
  })

  it('with locale sends the format and the text', async () => {
    const { sent } = await hydrate(<DatePicker aria-label="Date" locale="de-DE" defaultValue={new Date(2026, 1, 3)} />)
    expect(sent).toEqual({ placeholder: 'dd.mm.yyyy', value: '03.02.2026' })
  })
})

export function typedMayBeABoolean(typed: boolean, value: Date | null, report: (date: Date | null) => void) {
  return (
    <>
      <DatePicker typed={typed} />
      <DatePicker typed={typed} value={value} onValueChange={report} />
      <DatePicker typed={typed} onValueChange={(next: Date | null) => report(next)} />
    </>
  )
}

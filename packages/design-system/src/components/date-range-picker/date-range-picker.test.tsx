import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import type { DateRange } from 'react-day-picker'
import { Field, FieldControl, FieldLabel, FieldMessage } from '../field/field.js'
import { DateRangePicker } from './date-range-picker.js'

beforeAll(() => {
  Element.prototype.scrollIntoView = vi.fn()
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
})

const presets = [{ label: 'Last 7 days', range: { from: new Date(2026, 10, 14), to: new Date(2026, 10, 20) } }]
const trigger = () => screen.getByRole('combobox', { name: 'Range' })

function Controlled() {
  const [value, setValue] = useState<DateRange | undefined>()
  return (
    <DateRangePicker
      aria-label="Range"
      locale="en-US"
      calendarProps={{ defaultMonth: new Date(2026, 10, 1) }}
      value={value}
      onValueChange={setValue}
    />
  )
}

describe('DateRangePicker', () => {
  it('shows the range in words', () => {
    render(<DateRangePicker aria-label="Range" locale="en-US" value={presets[0]!.range} />)
    expect(trigger()).toHaveTextContent('Nov 14 – Nov 20, 2026')
  })

  it('collapses a one-day range to a single date', () => {
    const day = new Date(2026, 10, 20)
    render(<DateRangePicker aria-label="Range" locale="en-US" value={{ from: day, to: day }} />)
    expect(trigger()).toHaveTextContent(/^Nov 20, 2026$/)
  })

  it('asks for an end date while "to" is missing, in the given words', () => {
    const value = { from: new Date(2026, 10, 14) }
    const { rerender } = render(<DateRangePicker aria-label="Range" locale="en-US" value={value} />)
    expect(trigger()).toHaveTextContent('Nov 14, 2026 – choose an end date')
    rerender(
      <DateRangePicker aria-label="Range" locale="en-US" value={value} labels={{ chooseEndDate: 'pick an end' }} />,
    )
    expect(trigger()).toHaveTextContent('Nov 14, 2026 – pick an end')
  })

  it('a preset sets both ends', async () => {
    const onValueChange = vi.fn()
    render(<DateRangePicker aria-label="Range" presets={presets} onValueChange={onValueChange} />)
    await userEvent.click(trigger())
    await userEvent.click(screen.getByRole('button', { name: 'Last 7 days' }))
    expect(onValueChange).toHaveBeenCalledWith(presets[0]!.range)
  })

  it('caps the popover at the space the screen has, so presets wrap instead of overflowing', async () => {
    render(<DateRangePicker aria-label="Range" presets={presets} />)
    await userEvent.click(trigger())
    const popover = screen.getByRole('dialog')
    expect(popover).toHaveClass('max-w-(--radix-popover-content-available-width)')
    expect(popover).not.toHaveClass('max-w-full')
  })

  it('marks the preset that matches the current range as pressed', async () => {
    const withToday = [...presets, { label: 'Today', range: { from: new Date(2026, 10, 20), to: new Date(2026, 10, 20) } }]
    render(<DateRangePicker aria-label="Range" presets={withToday} defaultValue={{ from: new Date(2026, 10, 14), to: new Date(2026, 10, 20) }} />)
    await userEvent.click(trigger())
    expect(screen.getByRole('button', { name: 'Last 7 days' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'Today' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('first click sets the start, second the end and closes, third restarts', async () => {
    render(<Controlled />)
    await userEvent.click(trigger())
    await userEvent.click(screen.getByRole('button', { name: /November 10, 2026/ }))
    expect(trigger()).toHaveTextContent('Nov 10, 2026 – choose an end date')
    expect(screen.getByRole('grid')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: /November 12, 2026/ }))
    expect(trigger()).toHaveTextContent('Nov 10 – Nov 12, 2026')
    expect(screen.queryByRole('grid')).not.toBeInTheDocument()
    await userEvent.click(trigger())
    await userEvent.click(screen.getByRole('button', { name: /November 20, 2026/ }))
    expect(trigger()).toHaveTextContent('Nov 20, 2026 – choose an end date')
  })

  it('starts a new range when the one-day range is clicked', async () => {
    const day = new Date(2026, 10, 20)
    const onValueChange = vi.fn()
    render(<DateRangePicker aria-label="Range" value={{ from: day, to: day }} onValueChange={onValueChange} calendarProps={{ defaultMonth: day }} />)
    await userEvent.click(trigger())
    await userEvent.click(screen.getByRole('button', { name: /November 20, 2026/ }))
    expect(onValueChange).toHaveBeenLastCalledWith({ from: day })
  })

  it('marks the middle day of the range', async () => {
    render(<DateRangePicker aria-label="Range" value={{ from: new Date(2026, 10, 10), to: new Date(2026, 10, 12) }} />)
    await userEvent.click(trigger())
    const middle = screen.getByRole('button', { name: /November 11, 2026/ }).closest('td')
    expect(middle?.className).toContain('bg-primary-soft')
  })

  it('wires up inside Field', () => {
    render(
      <Field error="Pick a range" required>
        <FieldLabel>Range</FieldLabel>
        <FieldControl>
          <DateRangePicker locale="en-US" value={presets[0]!.range} />
        </FieldControl>
        <FieldMessage />
      </Field>,
    )
    const el = screen.getByRole('combobox', { name: /Range/ })
    expect(el).toHaveTextContent('Nov 14 – Nov 20, 2026')
    expect(el).toHaveAttribute('id')
    expect(el).toHaveAttribute('aria-describedby')
    expect(el).toHaveAttribute('aria-invalid', 'true')
    expect(el).toHaveAttribute('aria-required', 'true')
  })

  it('uncontrolled: shows defaultValue, updates on pick and submits both ends', async () => {
    const { container } = render(
      <DateRangePicker
        aria-label="Range"
        locale="en-US"
        name="stay"
        defaultValue={{ from: new Date(2026, 10, 3), to: new Date(2026, 10, 5) }}
      />,
    )
    const trigger = screen.getByRole('combobox', { name: 'Range' })
    expect(trigger).toHaveTextContent('Nov 3 – Nov 5, 2026')
    expect(container.querySelector('input[name="stayFrom"]')).toHaveValue('2026-11-03')
    expect(container.querySelector('input[name="stayTo"]')).toHaveValue('2026-11-05')
    await userEvent.click(trigger)
    await userEvent.click(screen.getByRole('button', { name: /November 10, 2026/ }))
    await userEvent.click(screen.getByRole('button', { name: /November 12, 2026/ }))
    expect(trigger).toHaveTextContent('Nov 10 – Nov 12, 2026')
    expect(container.querySelector('input[name="stayFrom"]')).toHaveValue('2026-11-10')
    expect(container.querySelector('input[name="stayTo"]')).toHaveValue('2026-11-12')
  })

  it('submits an empty end while the range is incomplete', () => {
    const { container } = render(
      <DateRangePicker aria-label="Range" name="stay" defaultValue={{ from: new Date(2026, 10, 3) }} />,
    )
    expect(container.querySelector('input[name="stayFrom"]')).toHaveValue('2026-11-03')
    expect(container.querySelector('input[name="stayTo"]')).toHaveValue('')
  })

  it('controlled: does not follow internal picks', async () => {
    render(
      <DateRangePicker
        aria-label="Range"
        locale="en-US"
        value={{ from: new Date(2026, 10, 3), to: new Date(2026, 10, 5) }}
        onValueChange={vi.fn()}
      />,
    )
    const trigger = screen.getByRole('combobox', { name: 'Range' })
    await userEvent.click(trigger)
    await userEvent.click(screen.getByRole('button', { name: /November 10, 2026/ }))
    expect(trigger).toHaveTextContent('Nov 3 – Nov 5, 2026')
  })

  it('stays uncontrolled when a wrapper forwards value={undefined}; null is controlled and empty', async () => {
    const { container, rerender } = render(
      <DateRangePicker
        aria-label="Range"
        locale="en-US"
        name="stay"
        value={undefined}
        defaultValue={{ from: new Date(2026, 10, 3), to: new Date(2026, 10, 5) }}
      />,
    )
    const trigger = screen.getByRole('combobox', { name: 'Range' })
    await userEvent.click(trigger)
    await userEvent.click(screen.getByRole('button', { name: /November 10, 2026/ }))
    await userEvent.click(screen.getByRole('button', { name: /November 12, 2026/ }))
    expect(container.querySelector('input[name="stayFrom"]')).toHaveValue('2026-11-10')
    rerender(<DateRangePicker aria-label="Range" name="stay" value={null} />)
    expect(trigger).toHaveTextContent('Pick a date range')
    expect(container.querySelector('input[name="stayFrom"]')).toHaveValue('')
  })
})

describe('DateRangePicker focus', () => {
  it('announces a popup, moves focus into the calendar on open and back to the trigger on Escape', async () => {
    render(<Controlled />)
    expect(trigger()).toHaveAttribute('aria-haspopup', 'dialog')
    expect(trigger()).toHaveAttribute('aria-expanded', 'false')
    await userEvent.click(trigger())
    expect(trigger()).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('dialog')).toContainElement(document.activeElement as HTMLElement)
    expect(screen.getByRole('grid')).toContainElement(document.activeElement as HTMLElement)
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('grid')).not.toBeInTheDocument()
    expect(trigger()).toHaveFocus()
  })
})

describe('DateRangePicker popup name', () => {
  async function open(picker: React.ReactElement) {
    render(picker)
    await userEvent.setup().click(screen.getByRole('combobox'))
  }

  it('is "Date range" for a picker with no label of its own', async () => {
    await open(<DateRangePicker />)
    expect(screen.getByRole('dialog', { name: 'Date range' })).toBeInTheDocument()
  })

  it('comes from labels.popup', async () => {
    await open(<DateRangePicker labels={{ popup: 'Zeitraum' }} />)
    expect(screen.getByRole('dialog', { name: 'Zeitraum' })).toBeInTheDocument()
  })

  it('is the aria-label of the trigger', async () => {
    await open(<DateRangePicker aria-label="Report period" />)
    expect(screen.getByRole('dialog', { name: 'Report period' })).toBeInTheDocument()
  })

  it('is the Field label', async () => {
    await open(
      <Field>
        <FieldLabel>Report period</FieldLabel>
        <FieldControl>
          <DateRangePicker />
        </FieldControl>
      </Field>,
    )
    expect(screen.getByRole('dialog', { name: 'Report period' })).toBeInTheDocument()
  })
})

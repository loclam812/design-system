import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { de, enUS } from 'react-day-picker/locale'
import { Calendar } from './calendar.js'
import { DirectionProvider } from '../../lib/direction.js'

describe('Calendar', () => {
  it('names each day with its visible number as a word, so voice control can say it', () => {
    render(<Calendar mode="single" defaultMonth={new Date(2026, 9, 1)} />)
    for (const day of screen.getAllByRole('button').filter((button) => /^\d+$/.test(button.textContent ?? ''))) {
      expect(day.getAttribute('aria-label')).toMatch(new RegExp(`(^|[^\\p{L}\\d])${day.textContent}([^\\p{L}\\d]|$)`, 'u'))
    }
  })

  it('keeps days outside the month at full muted contrast, not faded further', () => {
    const { container } = render(<Calendar mode="single" defaultMonth={new Date(2026, 9, 1)} />)
    const outside = container.querySelector('[data-outside]')
    expect(outside).not.toBeNull()
    expect(outside!.className).not.toMatch(/opacity/)
  })

  it('starts the week on Monday by default', () => {
    render(<Calendar mode="single" defaultMonth={new Date(2026, 10, 1)} />)
    expect(document.querySelector('thead th')).toHaveTextContent(/^Mo/)
  })

  it('calls onSelect with the picked day', async () => {
    const onSelect = vi.fn()
    render(<Calendar mode="single" defaultMonth={new Date(2026, 10, 1)} onSelect={onSelect} />)
    await userEvent.click(screen.getByRole('button', { name: /November 20, 2026/ }))
    expect(onSelect.mock.calls[0]?.[0]).toEqual(new Date(2026, 10, 20))
  })

  it('draws square day cells', () => {
    render(<Calendar mode="single" defaultMonth={new Date(2026, 10, 1)} />)
    expect(screen.getByRole('button', { name: /November 25/ })).toHaveClass('size-8')
  })

  it('overlays the native month and year selects on their labels', () => {
    render(<Calendar mode="single" captionLayout="dropdown" defaultMonth={new Date(1990, 0, 1)} startMonth={new Date(1920, 0)} endMonth={new Date(2026, 11)} />)
    const selects = screen.getAllByRole('combobox')
    expect(selects).toHaveLength(2)
    for (const select of selects) {
      expect(select).toHaveClass('absolute', 'opacity-0')
      expect(select.parentElement).toHaveAttribute('data-disabled', 'false')
      expect(select.parentElement).not.toHaveClass('data-disabled:opacity-50')
      expect(select.parentElement?.querySelector('.lucide-chevron-down')).not.toBeNull()
    }
  })

  it('joins a selected range into one continuous band', () => {
    render(<Calendar mode="range" defaultMonth={new Date(2026, 10, 1)} selected={{ from: new Date(2026, 10, 14), to: new Date(2026, 10, 20) }} />)
    expect(document.querySelector('table')).toHaveClass('border-spacing-x-0')
    expect(screen.getByRole('button', { name: /November 14/ }).parentElement).toHaveClass('[&:not(.ds-range-end)>button]:rounded-e-none')
    expect(screen.getByRole('button', { name: /November 20/ }).parentElement).toHaveClass('[&:not(.ds-range-start)>button]:rounded-s-none')
  })

  it('keeps a one-day range rounded on both sides', () => {
    render(<Calendar mode="range" defaultMonth={new Date(2026, 10, 1)} selected={{ from: new Date(2026, 10, 14), to: new Date(2026, 10, 14) }} />)
    const cell = screen.getByRole('button', { name: /November 14/ }).parentElement
    expect(cell).toHaveClass('ds-range-start', 'ds-range-end', '[&:not(.ds-range-end)>button]:rounded-e-none', '[&:not(.ds-range-start)>button]:rounded-s-none')
  })

  it('marks today with a dot that turns light on a selected day', () => {
    const today = new Date()
    render(<Calendar mode="single" selected={today} defaultMonth={today} />)
    const cell = document.querySelector('td[data-today]')!
    expect(cell.className).toContain('[&>button]:after:bg-primary')
    expect(cell.className).toContain('[&[data-selected]>button]:after:bg-primary-fg')
    expect(cell.className).not.toContain('shadow-[inset')
  })

  it('keeps the today dot visible inside a range', () => {
    const today = new Date()
    const shift = (days: number) => new Date(today.getFullYear(), today.getMonth(), today.getDate() + days)
    render(<Calendar mode="range" selected={{ from: shift(-2), to: shift(2) }} defaultMonth={today} />)
    const cell = document.querySelector('td[data-today]')!
    expect(cell.className).toContain('[&.ds-range-middle[data-selected]>button]:after:bg-primary-soft-fg')
  })
})

describe('Calendar in right-to-left', () => {
  it('lays the grid out right to left', () => {
    render(
      <DirectionProvider dir="rtl">
        <Calendar mode="single" defaultMonth={new Date(2026, 10, 1)} />
      </DirectionProvider>,
    )
    expect(document.querySelector('[data-slot=calendar]')).toHaveAttribute('dir', 'rtl')
  })
})

describe('Calendar accessibility', () => {
  it('is a named grid whose days move with the arrow keys, and its month buttons are named', async () => {
    render(<Calendar mode="single" defaultMonth={new Date(2026, 10, 1)} />)
    expect(screen.getByRole('grid', { name: /November 2026/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /previous month/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /next month/i })).toBeInTheDocument()
    const day = screen.getByRole('button', { name: /November 20, 2026/ })
    day.focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(screen.getByRole('button', { name: /November 21, 2026/ })).toHaveFocus()
    await userEvent.keyboard('{ArrowDown}')
    expect(screen.getByRole('button', { name: /November 28, 2026/ })).toHaveFocus()
  })

  it('is one Tab stop; PageDown moves to the next month and Home to the start of the week', async () => {
    render(<Calendar mode="single" defaultMonth={new Date(2026, 10, 1)} />)
    expect(document.querySelectorAll('td button[tabindex="0"]')).toHaveLength(1)
    screen.getByRole('button', { name: /November 20, 2026/ }).focus()
    await userEvent.keyboard('{Home}')
    expect(screen.getByRole('button', { name: /November 16, 2026/ })).toHaveFocus()
    await userEvent.keyboard('{PageDown}')
    expect(screen.getByRole('grid', { name: /December 2026/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /December 16, 2026/ })).toHaveFocus()
    await userEvent.keyboard('{PageUp}')
    expect(screen.getByRole('grid', { name: /November 2026/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /November 16, 2026/ })).toHaveFocus()
  })

  it('hides the chevron icons from assistive tech', () => {
    render(<Calendar mode="single" defaultMonth={new Date(2026, 10, 1)} />)
    expect(screen.getByRole('button', { name: /next month/i }).querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })

  it("says today and selected in the locale's language, and in English for an English locale", () => {
    const today = new Date()
    const { unmount } = render(<Calendar mode="single" locale={de} defaultMonth={today} selected={today} />)
    const german = screen.getByRole('button', { name: /^Heute, / })
    expect(german).toHaveAccessibleName(/, ausgewählt$/)
    expect(german).toHaveAccessibleName(new RegExp(`\\b${today.getDate()}\\. `))
    unmount()
    render(<Calendar mode="single" locale={enUS} defaultMonth={today} selected={today} />)
    expect(screen.getByRole('button', { name: /^Today, / })).toHaveAccessibleName(new RegExp(` ${today.getDate()}, \\d{4}, selected$`))
  })
})

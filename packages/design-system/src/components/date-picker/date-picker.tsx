import { Calendar as CalendarIcon } from 'lucide-react'
import { type ComponentProps, useState } from 'react'
import { cn } from '../../lib/cn.js'
import { Calendar, type CalendarOptions } from '../calendar/calendar.js'
import { Popover, PopoverContent, PopoverTrigger } from '../popover/popover.js'
import { selectTriggerClasses } from '../select/select.js'

export function toLocalDateString(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export interface DatePickerProps extends Omit<ComponentProps<'button'>, 'value' | 'defaultValue' | 'name' | 'children'> {
  /** Controlled when not `undefined`; `null` is controlled and empty. */
  value?: Date | null
  /** Initial value for uncontrolled use. Ignored when `value` is not `undefined`. */
  defaultValue?: Date
  /** Renders a hidden input with the value as `yyyy-MM-dd` so it submits with a form. */
  name?: string
  onValueChange?: (date: Date) => void
  placeholder?: string
  /** BCP 47 tag for the trigger text. Defaults to the runtime locale. The calendar uses `calendarProps.locale`. */
  locale?: string
  formatDate?: (date: Date) => string
  /** Forwarded to Calendar, e.g. `disabled`, `startMonth`, `endMonth`, `captionLayout`, `locale`. */
  calendarProps?: CalendarOptions
}

/**
 * Rules:
 * - The week starts on Monday.
 * - Typing a date is not supported in v1; pick from the calendar.
 * - The value is a local calendar date (midnight in the user's time zone). Never serialise it with `toISOString()`, which
 *   shifts the day east of UTC; use `toLocalDateString(date)` (yyyy-MM-dd from local parts).
 * - Clicking the selected day keeps it; there is no clear action. A product that needs one controls the picker and
 *   renders its own clear button that sets `value={null}` (the placeholder shows). `value={undefined}` means uncontrolled.
 * - Uncontrolled use: pass `defaultValue`. Pass `name` to submit the value with a form.
 * - For dates far from today (date of birth), pass `calendarProps={{ captionLayout: 'dropdown', startMonth, endMonth }}`.
 * - In forced colors (Windows contrast themes) the open trigger keeps a focus outline until a part inside the popup shows keyboard focus.
 * - In forced colors (Windows contrast themes) the placeholder is in the disabled colour, so it does not read as a picked value.
 * - In forced colors (Windows contrast themes) an invalid trigger has a 2px border; a valid one has 1px.
 * - In forced colors (Windows contrast themes) the calendar icon takes the text colour of the trigger.
 * - Accessibility: The trigger is a `combobox` with `aria-haspopup="dialog"` and `aria-expanded`, named by its Field label and reading the chosen date; Enter opens the calendar, a dialog named by `placeholder`, with focus on the selected day, arrow keys move between days, and Esc or a pick closes it and returns focus to the trigger.
 */
export function DatePicker(allProps: DatePickerProps) {
  const {
    value,
    defaultValue,
    name,
    onValueChange,
    placeholder = 'Pick a date',
    locale,
    formatDate = (date) => new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(date),
    calendarProps,
    disabled,
    className,
    ...props
  } = allProps
  const [open, setOpen] = useState(false)
  const [internal, setInternal] = useState(defaultValue)
  const current = (value !== undefined ? value : internal) ?? undefined
  return (
    <>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            role="combobox"
            aria-haspopup="dialog"
            aria-expanded={open}
            data-slot="date-picker-trigger"
            data-placeholder={current ? undefined : ''}
            disabled={disabled}
            className={cn(selectTriggerClasses, className)}
            {...props}
          >
            <span>{current ? formatDate(current) : placeholder}</span>
            <CalendarIcon className="size-4 shrink-0 text-fg-muted" aria-hidden />
          </button>
        </PopoverTrigger>
        <PopoverContent aria-label={placeholder} className="w-auto p-0">
          <Calendar
            autoFocus
            defaultMonth={current}
            {...calendarProps}
            mode="single"
            required
            selected={current}
            onSelect={(date) => {
              setInternal(date)
              onValueChange?.(date)
              setOpen(false)
            }}
          />
        </PopoverContent>
      </Popover>
      {name && <input type="hidden" name={name} value={current ? toLocalDateString(current) : ''} disabled={disabled} />}
    </>
  )
}

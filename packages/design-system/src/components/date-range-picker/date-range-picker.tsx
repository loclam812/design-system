import { Calendar as CalendarIcon } from 'lucide-react'
import { type ComponentProps, useState } from 'react'
import type { DateRange } from 'react-day-picker'
import { toLocalDateString } from '../date-picker/date-picker.js'
import { cn } from '../../lib/cn.js'
import { Button } from '../button/button.js'
import { Calendar, type CalendarOptions } from '../calendar/calendar.js'
import { Popover, PopoverContent, PopoverTrigger } from '../popover/popover.js'
import { selectTriggerClasses } from '../select/select.js'

export interface DateRangePreset {
  label: string
  range: { from: Date; to: Date }
}

export interface DateRangePickerProps extends Omit<ComponentProps<'button'>, 'value' | 'defaultValue' | 'name' | 'children'> {
  /** Controlled when not `undefined`; `null` is controlled and empty. */
  value?: DateRange | null
  /** Initial value for uncontrolled use. Ignored when `value` is not `undefined`. */
  defaultValue?: DateRange
  /** Renders hidden inputs `${name}From` and `${name}To` (`yyyy-MM-dd`, empty while missing) so the range submits with a form. */
  name?: string
  onValueChange?: (range: DateRange | undefined) => void
  presets?: DateRangePreset[]
  placeholder?: string
  /** BCP 47 tag for the trigger text. Defaults to the runtime locale. The calendar uses `calendarProps.locale`. */
  locale?: string
  labels?: { chooseEndDate?: string }
  /** Forwarded to Calendar, e.g. `disabled`, `startMonth`, `endMonth`, `locale`. */
  calendarProps?: CalendarOptions
}

function matchesPreset(current: DateRange | undefined, range: DateRange) {
  const sameEnd = (a?: Date, b?: Date) => (a && b ? isSameDay(a, b) : a === b)
  return Boolean(current?.from) && sameEnd(current?.from, range.from) && sameEnd(current?.to, range.to)
}

function isSameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
}

/**
 * Rules:
 * - First click sets the start, second click the end. A click after that starts a new range.
 * - Presets cover the common ranges (today, last 7 days, this month) and sit to the left of the calendar.
 * - The input shows the range in words, and asks for the end date while it is missing.
 * - Values are local calendar dates; never serialise them with `toISOString()` (use `toLocalDateString`).
 * - Closing the popover after only the start click leaves `{ from }` as the value; treat a missing `to` as incomplete.
 */
export function DateRangePicker(allProps: DateRangePickerProps) {
  const {
    value,
    defaultValue,
    name,
    onValueChange,
    presets = [],
    placeholder = 'Pick a date range',
    locale,
    labels,
    calendarProps,
    disabled,
    className,
    ...props
  } = allProps
  const [open, setOpen] = useState(false)
  const [internal, setInternal] = useState(defaultValue)
  const current = (value !== undefined ? value : internal) ?? undefined
  const monthDay = new Intl.DateTimeFormat(locale, {
    month: 'short',
    day: 'numeric',
  })
  const fullDate = new Intl.DateTimeFormat(locale, { dateStyle: 'medium' })
  const { from, to } = current ?? {}
  let text = ''
  if (from && !to) text = `${fullDate.format(from)} – ${labels?.chooseEndDate ?? 'choose an end date'}`
  else if (from && to && isSameDay(from, to)) text = fullDate.format(from)
  else if (from && to) {
    text =
      from.getFullYear() === to.getFullYear()
        ? `${monthDay.format(from)} – ${fullDate.format(to)}`
        : `${fullDate.format(from)} – ${fullDate.format(to)}`
  }
  return (
    <>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            role="combobox"
            aria-haspopup="dialog"
            aria-expanded={open}
            data-slot="date-range-picker-trigger"
            data-placeholder={text ? undefined : ''}
            disabled={disabled}
            className={cn(selectTriggerClasses, className)}
            {...props}
          >
            <span>{text || placeholder}</span>
            <CalendarIcon className="size-4 shrink-0 text-fg-muted" aria-hidden />
          </button>
        </PopoverTrigger>
        <PopoverContent className="flex w-fit flex-wrap gap-1 p-2">
          {presets.length > 0 && (
            <div className="grid min-w-30 content-start gap-0.5 p-1">
              {presets.map((preset) => (
                <Button
                  key={preset.label}
                  variant="ghost"
                  size="sm"
                  aria-pressed={matchesPreset(current, preset.range)}
                  className="justify-start aria-pressed:bg-primary-soft aria-pressed:text-primary-soft-fg"
                  onClick={() => {
                    setInternal(preset.range)
                    onValueChange?.(preset.range)
                    setOpen(false)
                  }}
                >
                  {preset.label}
                </Button>
              ))}
            </div>
          )}
          <Calendar
            autoFocus
            className="p-1"
            defaultMonth={from}
            {...calendarProps}
            mode="range"
            resetOnSelect
            selected={current}
            onSelect={(range) => {
              setInternal(range)
              onValueChange?.(range)
              if (range?.from && range.to) setOpen(false)
            }}
          />
        </PopoverContent>
      </Popover>
      {name && (
        <>
          <input type="hidden" name={`${name}From`} value={from ? toLocalDateString(from) : ''} disabled={disabled} />
          <input type="hidden" name={`${name}To`} value={to ? toLocalDateString(to) : ''} disabled={disabled} />
        </>
      )}
    </>
  )
}

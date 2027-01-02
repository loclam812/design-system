import { Calendar as CalendarIcon } from 'lucide-react'
import { type ComponentProps, useState } from 'react'
import type { DateRange } from 'react-day-picker'
import { toLocalDateString } from '../date-picker/date-picker.js'
import { cn } from '../../lib/cn.js'
import { useLabels, useLocale, useWords } from '../../lib/language.js'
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
  labels?: { chooseEndDate?: string; popup?: string }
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

/** The range in words: "1 Nov – 30 Nov 2026", or the start and a prompt for the end while it is missing. */
export function formatRange(range: DateRange | undefined, locale?: string, chooseEndDate = 'choose an end date') {
  const { from, to } = range ?? {}
  const fullDate = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric' })
  if (from && !to) return `${fullDate.format(from)} – ${chooseEndDate}`
  if (!from || !to) return ''
  if (isSameDay(from, to)) return fullDate.format(from)
  if (from.getFullYear() !== to.getFullYear()) return `${fullDate.format(from)} – ${fullDate.format(to)}`
  return `${new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric' }).format(from)} – ${fullDate.format(to)}`
}

/** Presets beside a range calendar; `onPick` says `done` once a preset or a full range is picked. */
export function DateRangePanel({
  current,
  presets = [],
  calendarProps,
  onPick,
}: {
  current: DateRange | undefined
  presets?: DateRangePreset[]
  calendarProps?: CalendarOptions
  onPick: (range: DateRange | undefined, done: boolean) => void
}) {
  return (
    <div className="flex w-fit flex-wrap gap-1">
      {presets.length > 0 && (
        <div className="grid min-w-30 content-start gap-0.5 p-1">
          {presets.map((preset) => (
            <Button
              key={preset.label}
              variant="ghost"
              size="sm"
              data-preset=""
              aria-pressed={matchesPreset(current, preset.range)}
              className="justify-start aria-pressed:bg-primary-soft aria-pressed:text-primary-soft-fg"
              onClick={() => onPick(preset.range, true)}
            >
              {preset.label}
            </Button>
          ))}
        </div>
      )}
      <Calendar
        autoFocus
        className="p-1"
        defaultMonth={current?.from}
        {...calendarProps}
        mode="range"
        resetOnSelect
        selected={current}
        onSelect={(range, triggerDate) => {
          const next = range ?? { from: triggerDate }
          onPick(next, Boolean(next.to))
        }}
      />
    </div>
  )
}

/**
 * Rules:
 * - First click sets the start, second click the end. A click after that starts a new range.
 * - Presets cover the common ranges (today, last 7 days, this month) and sit to the left of the calendar.
 * - The input shows the range in words, and asks for the end date while it is missing.
 * - Values are local calendar dates; never serialise them with `toISOString()` (use `toLocalDateString`).
 * - Closing the popover after only the start click leaves `{ from }` as the value; treat a missing `to` as incomplete.
 * - In forced colors (Windows contrast themes) the open trigger keeps a focus outline until a part inside the popup shows keyboard focus.
 * - In forced colors (Windows contrast themes) the preset that matches the range is filled.
 * - In forced colors (Windows contrast themes) the placeholder is in the disabled colour, so it does not read as a picked value.
 * - In forced colors (Windows contrast themes) an invalid trigger has a 2px border; a valid one has 1px.
 * - In forced colors (Windows contrast themes) the calendar icon takes the text colour of the trigger.
 * - Accessibility: the trigger is a `combobox` with `aria-haspopup="dialog"` and `aria-expanded`, named by `aria-label`, `aria-labelledby` or the Field label, and its text is the range in words; Enter or Space opens a popover, a `dialog` named like the trigger (the Field label, `aria-labelledby` or `aria-label`), else "Date range" (`labels.popup`), with focus in the calendar, and Escape closes it and returns focus to the trigger; presets are buttons whose `aria-pressed` marks the matching range; the calendar icon is hidden.
 */
export function DateRangePicker(allProps: DateRangePickerProps) {
  const {
    value,
    defaultValue,
    name,
    onValueChange,
    presets = [],
    placeholder: ownPlaceholder,
    locale: ownLocale,
    labels: ownLabels,
    calendarProps,
    disabled,
    className,
    ...props
  } = allProps
  const labels = useLabels('DateRangePicker', ownLabels)
  const locale = useLocale(ownLocale)
  const given = useWords('DateRangePicker')
  const placeholder = ownPlaceholder ?? given?.placeholder ?? 'Pick a date range'
  const [open, setOpen] = useState(false)
  const [internal, setInternal] = useState(defaultValue)
  const current = (value !== undefined ? value : internal) ?? undefined
  const { from, to } = current ?? {}
  const text = formatRange(current, locale, labels?.chooseEndDate)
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
        <PopoverContent aria-label={props['aria-label'] ?? labels?.popup ?? 'Date range'} aria-labelledby={props['aria-labelledby']} className="w-fit p-2">
          <DateRangePanel
            current={current}
            presets={presets}
            calendarProps={calendarProps}
            onPick={(range, done) => {
              setInternal(range)
              onValueChange?.(range)
              if (done) setOpen(false)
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

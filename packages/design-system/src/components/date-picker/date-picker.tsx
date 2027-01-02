import { Calendar as CalendarIcon } from 'lucide-react'
import { type ComponentProps, type KeyboardEvent, useId, useRef, useState, useSyncExternalStore } from 'react'
import { cn } from '../../lib/cn.js'
import { useDirection } from '../../lib/direction.js'
import { mergeLabels } from '../../lib/merge-labels.js'
import { useLabels, useLocale, useWords } from '../../lib/language.js'
import { Button } from '../button/button.js'
import { Calendar, type CalendarOptions } from '../calendar/calendar.js'
import { Input } from '../input/input.js'
import { Popover, PopoverAnchor, PopoverContent, PopoverTrigger } from '../popover/popover.js'
import { selectTriggerClasses } from '../select/select.js'
import { datePattern, readDate, writeDate } from './date-text.js'
import { toLocalDateString } from './local-date.js'

export { toLocalDateString }

interface SharedProps {
  /** Controlled when not `undefined`; `null` is controlled and empty. */
  value?: Date | null
  /** Initial value for uncontrolled use. Ignored when `value` is not `undefined`. */
  defaultValue?: Date
  /** Renders a hidden input so the value submits with a form: `yyyy-MM-dd`, the typed text when it is not a date, or empty. */
  name?: string
  /** The typed field shows the locale's format (`dd.mm.yyyy`) by default; with `typed={false}`, "Pick a date". */
  placeholder?: string
  /** BCP 47 tag for the field's text. Defaults to the runtime locale. The calendar uses `calendarProps.locale`. */
  locale?: string
  /** Forwarded to Calendar, e.g. `disabled`, `startMonth`, `endMonth`, `captionLayout`, `locale`. */
  calendarProps?: CalendarOptions
}

export interface TypedDatePickerProps
  extends SharedProps,
    Omit<ComponentProps<'input'>, keyof SharedProps | 'children' | 'type' | 'min' | 'max' | 'onChange'> {
  /** A text field with a calendar button. `false` is a button that only opens the calendar. */
  typed?: true
  /** The date, `null` when empty, or an invalid `Date` when the text is not a date. */
  onValueChange?: (date: Date | null) => void
  /** The earliest and latest day of the calendar. A typed date outside them is still reported. */
  min?: Date
  max?: Date
  /** Names of the calendar button and of its popup. */
  labels?: { openCalendar?: string; calendar?: string }
}

export interface CalendarDatePickerProps
  extends SharedProps,
    Omit<ComponentProps<'button'>, keyof SharedProps | 'children'> {
  typed: false
  onValueChange?: (date: Date) => void
  formatDate?: (date: Date) => string
}

export type DatePickerProps = TypedDatePickerProps | CalendarDatePickerProps

const defaultLabels = { openCalendar: 'Open calendar', calendar: 'Choose a date' }

interface TypedState {
  text: string
  /** What the text reads as: a date, `null` when empty, an invalid `Date` when it is not one. */
  read: Date | null
  /** The `value` prop and locale already taken into the text. */
  seen: number | null | undefined
  locale: string | undefined
}

const timeOf = (date: Date | null | undefined) => date && date.getTime()
const isDate = (date: Date | null | undefined): date is Date => date != null && !Number.isNaN(date.getTime())
const sameDay = (a: Date, b: Date) => toLocalDateString(a) === toLocalDateString(b)
const subscribeNever = () => () => {}

function TypedDatePicker({
  typed: _,
  value,
  defaultValue,
  name,
  onValueChange,
  placeholder,
  locale,
  min,
  max,
  labels,
  calendarProps,
  disabled,
  readOnly,
  className,
  onBlur,
  onKeyDown,
  ...props
}: TypedDatePickerProps) {
  labels = useLabels('DatePicker', labels)
  const letters = useWords('DatePicker')?.letters
  locale = useLocale(locale)
  const words = mergeLabels(defaultLabels, labels)
  const dir = useDirection()
  const anchor = useRef<HTMLDivElement>(null)
  const buttonId = useId()
  const labelledBy = props['aria-labelledby']
  const fieldName = props['aria-label']
  const [open, setOpen] = useState(false)
  // A server does not know the runtime locale of the browser, so without `locale` the text and format wait for hydration.
  const hydrated = useSyncExternalStore(subscribeNever, () => true, () => false)
  const localeKnown = hydrated || locale !== undefined
  const [state, setState] = useState<TypedState>(() => {
    const initial = (value !== undefined ? value : defaultValue) ?? null
    return { text: isDate(initial) ? writeDate(initial, locale) : '', read: initial, seen: timeOf(value), locale }
  })

  const seen = timeOf(value)
  if (!Object.is(seen, state.seen) || locale !== state.locale) {
    let { text, read } = state
    if (value !== undefined && !Object.is(seen, state.seen)) {
      if (value === null) [text, read] = ['', null]
      else if (isDate(value) && !(isDate(read) && sameDay(value, read))) [text, read] = [writeDate(value, locale), value]
    }
    if (locale !== state.locale && isDate(read)) text = writeDate(read, locale)
    setState({ text, read, seen, locale })
  }

  const current = isDate(state.read) ? state.read : undefined
  const locked = disabled || readOnly
  if (open && locked) setOpen(false)

  function type(text: string) {
    const read = text.trim() === '' ? null : (readDate(text, locale, new Date(), max) ?? new Date(Number.NaN))
    setState({ ...state, text, read })
    if (!Object.is(timeOf(read), timeOf(state.read))) onValueChange?.(read)
  }

  function rewrite() {
    if (!current) return
    // A controlled `value` the product did not move to the typed day wins, so the field never shows what is not held.
    if (value === null) return setState({ ...state, text: '', read: null })
    const date = isDate(value) && !sameDay(value, current) ? value : current
    setState({ ...state, text: writeDate(date, locale), read: date })
  }

  function keyDown(event: KeyboardEvent<HTMLInputElement>) {
    onKeyDown?.(event)
    if (event.defaultPrevented) return
    if (event.key === 'Enter') rewrite()
    else if (event.altKey && event.key === 'ArrowDown' && !locked) {
      event.preventDefault()
      setOpen(true)
    }
  }

  const bounds = [...(min ? [{ before: min }] : []), ...(max ? [{ after: max }] : [])]

  return (
    <>
      <Popover open={open && !locked} onOpenChange={setOpen}>
        <PopoverAnchor asChild>
          <div ref={anchor} data-slot="date-picker" className={cn('flex w-full items-center gap-1', className)}>
            <Input
              inputMode="numeric"
              autoComplete="off"
              // Digits and separators read left to right in every language.
              dir="ltr"
              placeholder={placeholder ?? (localeKnown ? datePattern(locale, letters) : undefined)}
              value={localeKnown ? state.text : ''}
              disabled={disabled}
              readOnly={readOnly}
              onChange={(event) => type(event.target.value)}
              onBlur={(event) => {
                rewrite()
                onBlur?.(event)
              }}
              onKeyDown={keyDown}
              // The padding gives way in a narrow field, so ten characters still fit at 140px.
              className={cn('min-w-0 flex-1 px-[clamp(0.25rem,calc(50%-4.125rem),0.75rem)] tabular-nums forced-colors:aria-invalid:px-[calc(clamp(0.25rem,calc(50%-4.125rem),0.75rem)-1px)]', dir === 'rtl' && 'text-end')}
              {...props}
            />
            {!readOnly && (
              <PopoverTrigger asChild>
                <Button
                  variant="ghost"
                  iconOnly
                  className="shrink-0"
                  id={buttonId}
                  aria-label={!labelledBy && fieldName ? `${words.openCalendar} ${fieldName}` : words.openCalendar}
                  aria-labelledby={labelledBy ? `${buttonId} ${labelledBy}` : undefined}
                  disabled={disabled}
                >
                  <CalendarIcon aria-hidden />
                </Button>
              </PopoverTrigger>
            )}
          </div>
        </PopoverAnchor>
        <PopoverContent
          aria-label={fieldName ?? words.calendar}
          aria-labelledby={labelledBy}
          className="w-auto p-0"
          onCloseAutoFocus={(event) => {
            event.preventDefault()
            // A press on another control keeps the focus it took; `body` and a dialog or `main` with `tabindex="-1"` are no control.
            const active = document.activeElement as HTMLElement | null
            if (!active || (active.tabIndex < 0 && !active.isContentEditable)) anchor.current?.querySelector('input')?.focus()
          }}
        >
          <Calendar
            autoFocus
            startMonth={min}
            endMonth={max}
            {...calendarProps}
            defaultMonth={current ?? calendarProps?.defaultMonth}
            disabled={[...bounds, ...[calendarProps?.disabled ?? []].flat()]}
            mode="single"
            required
            selected={current}
            onSelect={(date) => {
              // `seen` takes the pick, so a controlled `value` that stays as it was replaces the text again.
              setState({ ...state, text: writeDate(date, locale), read: date, seen: value === undefined ? undefined : date.getTime() })
              onValueChange?.(date)
              setOpen(false)
            }}
          />
        </PopoverContent>
      </Popover>
      {name && (
        <input type="hidden" name={name} value={current ? toLocalDateString(current) : state.read ? state.text : ''} disabled={disabled} />
      )}
    </>
  )
}

function CalendarDatePicker({
  typed: _,
  value,
  defaultValue,
  name,
  onValueChange,
  placeholder,
  locale,
  formatDate = (date) => new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(date),
  calendarProps,
  disabled,
  className,
  ...props
}: CalendarDatePickerProps) {
  locale = useLocale(locale)
  const given = useWords('DatePicker')
  placeholder ??= given?.placeholder ?? 'Pick a date'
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
        <PopoverContent aria-label={props['aria-label'] ?? placeholder} aria-labelledby={props['aria-labelledby']} className="w-auto p-0">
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

/**
 * Rules:
 * - The date is typed or picked: a text field with a calendar button. Use `typed={false}`, a button that only opens the calendar, for a date nobody knows by heart, such as the next free delivery day.
 * - The week starts on Monday.
 * - The field accepts the locale's order of day, month and year with ".", "/", "-" or a space between them, one or two digits for day and month, two or four for the year, and digits alone ("24121984"). Spaces around a separator and one final dot are accepted, as in "24. 12. 1984.". A two-digit year is the one from 80 years back to 20 ahead of today, and a century earlier when that would be after `max`.
 * - Leaving the field or Enter rewrites a date in the locale's order with two-digit day and month and a four-digit year; any other text stays as typed. In controlled use, a typed date the product did not take over is replaced there by `value`, or emptied when `value` is `null`. Digits are Latin and the calendar Gregorian in every locale; other digits and calendars are not read.
 * - `onValueChange` runs on every keystroke that changes the reading, and on a pick: a `Date`, `null` when empty, or an invalid `Date` when the text is not a date. Check it with `dateProblem`, and in controlled use keep what you are given, the invalid `Date` included. With `typed={false}` it only ever reports a date.
 * - The component shows no error of its own, and a typed date can be wrong: every form with a typed date checks it on submit and puts its words in the `Field`. `dateProblem(date, { min, max, disabled })` takes the field's `min` and `max`, and its `calendarProps.disabled` as `disabled`, and returns `'invalid'` ("Enter a date like 24.12.1984"), `'min'` ("Choose a date from 01.01.2024"), `'max'` ("Choose a date up to 31.12.2024"), `'disabled'` ("Choose a day from Monday to Friday") or `undefined`. It says nothing about an empty field. Call it from client code: a Server Component or a server action cannot, and checks the submitted text itself.
 * - `min` and `max` close the days outside them and stop the month arrows there; `calendarProps.disabled` closes further days; `calendarProps.startMonth` and `endMonth` replace where the arrows stop. A closed day can still be typed, whichever of these closes it, and is reported: the product's check (`dateProblem`) refuses it and names the limit. `dateProblem` does not know `startMonth`, `endMonth` or `hidden`: use `min`, `max` and `disabled` for dates that are wrong. `min`, `max` and `labels` exist only on the typed field; with `typed={false}`, use `calendarProps`.
 * - The placeholder is the format ("dd.mm.yyyy"). Give it with an example in the Field's help text too ("Day.Month.Year, e.g. 24.12.1984"), because a placeholder disappears on the first key.
 * - Rendered on a server, pass `locale`, so the format shown is the one that is read. Without it the field has no text and no format until it has mounted in the browser.
 * - A field that is mounted again starts empty after text that was not a date, because an invalid `Date` cannot be turned back into text: reset it to `null` there.
 * - The value is a local calendar date (midnight in the user's time zone). Never serialise it with `toISOString()`, which
 *   shifts the day east of UTC; use `toLocalDateString(date)` (yyyy-MM-dd from local parts).
 * - Pass `name` to submit the value with a form: `yyyy-MM-dd` for a date, the text as typed when it is not a date, so a server refuses it, and an empty string when empty.
 * - Deleting the text clears the value. With `typed={false}`, clicking the selected day keeps it and there is no clear action: a product that needs one controls the picker and renders its own button that sets `value={null}`.
 * - Uncontrolled use: pass `defaultValue`. `value={undefined}` means uncontrolled.
 * - For dates far from today picked in the calendar, pass `calendarProps={{ captionLayout: 'dropdown', startMonth, endMonth }}`.
 * - In forced colors (Windows contrast themes) an invalid field or trigger has a 2px border; a valid one has 1px.
 * - In forced colors (Windows contrast themes) the calendar icon takes the text colour around it.
 * - In forced colors (Windows contrast themes) the open trigger of `typed={false}` keeps a focus outline until a part inside the popup shows keyboard focus.
 * - In forced colors (Windows contrast themes) the placeholder of `typed={false}` is in the disabled colour, so it does not read as a picked value.
 * - Accessibility: A text input named by its Field label or `aria-label`, followed by a button named "Open calendar" and then the name of the field, with `aria-haspopup="dialog"` and `aria-expanded`; the button or Alt+↓ in the input opens a dialog named like the field ("Choose a date" for a field without a name; both words in `labels`) with focus on the selected day, arrow keys move between days, and Esc or a pick closes it and returns focus to the input. With `typed={false}` the trigger is a `combobox` named by its Field label and reading the chosen date; Enter opens the dialog, named like the field (by `placeholder` for a field without a name), and closing returns focus to the trigger.
 */
export function DatePicker(props: DatePickerProps) {
  return props.typed === false ? <CalendarDatePicker {...props} /> : <TypedDatePicker {...props} />
}

import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from 'lucide-react'
import { DayPicker, type DayPickerProps, type Labels, type PropsBase } from 'react-day-picker'
import { cn } from '../../lib/cn.js'
import { useDirection } from '../../lib/direction.js'
import { focusRing, focusWithinRing } from '../../lib/focus.js'
import { useLanguage } from '../../lib/language.js'

export type CalendarProps = DayPickerProps

/** Calendar options a picker lets the caller set; the picker owns mode, selection and `required`. */
export type CalendarOptions = Omit<PropsBase, 'mode'>

const chevrons = { up: ChevronUp, down: ChevronDown, left: ChevronLeft, right: ChevronRight }

function Chevron({ orientation = 'right' }: { orientation?: keyof typeof chevrons }) {
  const Icon = chevrons[orientation]
  return <Icon className={orientation === 'down' ? 'size-3.5 text-fg-muted' : 'size-4'} aria-hidden />
}

const navButton =
  `inline-flex size-control-sm cursor-pointer items-center justify-center rounded-sm text-fg hover:bg-surface-2 disabled:cursor-not-allowed aria-disabled:cursor-not-allowed aria-disabled:opacity-40 aria-disabled:hover:bg-transparent forced-colors:aria-disabled:text-[GrayText] forced-colors:aria-disabled:opacity-100 ${focusRing}`

const dayButton = [
  'size-8 cursor-pointer rounded-sm text-small tabular-nums text-fg transition-colors enabled:hover:bg-surface-2 enabled:active:bg-surface-3',
  focusRing,
].join(' ')

function mergeClassNames(base: Record<string, string>, extra: CalendarProps['classNames']) {
  const merged = { ...base }
  for (const [key, value] of Object.entries(extra ?? {})) merged[key] = cn(base[key], value)
  return merged
}

// The day picker's default label reads "October 26th", which hides the visible "26" from voice control; the locale's own long date keeps the number as a word.
// The same words as the day picker's default; a locale from `react-day-picker/locale` brings its own.
const defaultDayWords = {
  today: (date: string) => `Today, ${date}`,
  selected: (date: string) => `${date}, selected`,
}

const labelDayButton: Labels['labelDayButton'] = (date, modifiers, options, dateLib) => {
  const localeLabel = options?.locale?.labels?.labelDayButton
  if (typeof localeLabel === 'function' && !options?.locale?.code.startsWith('en')) return localeLabel(date, modifiers, options, dateLib)
  let label = new Intl.DateTimeFormat(options?.locale?.code, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }).format(date)
  if (modifiers.today) label = defaultDayWords.today(label)
  if (modifiers.selected) label = defaultDayWords.selected(label)
  return label
}

/**
 * Rules:
 * - The week starts on Monday.
 * - Pass a `locale` from `react-day-picker/locale` to localise the month and weekday names and the words read out ("Today", "selected", the month arrows); a plain date-fns locale leaves those words in English. The week start stays Monday unless `weekStartsOn` is set.
 * - Selected values are local calendar dates (midnight in the user's time zone). Never serialise them with `toISOString()`; use `toLocalDateString` from date-picker.
 * - Inside DirectionProvider in right-to-left, the grid, the arrow keys and the month chevrons mirror.
 * - A month arrow that stops at `startMonth` or `endMonth` is faded and does not answer the pointer.
 * - Today has a dot under the number (light on a filled day, dark inside a range), the selected day a primary fill, and days outside the month are muted.
 * - In forced colors (Windows contrast themes) today keeps its dot, and the month and year dropdowns keep a focus outline.
 * - In forced colors (Windows contrast themes) selected days are filled, a range as one band; an unavailable selected day has a grey edge, which stays under keyboard focus.
 * - In forced colors (Windows contrast themes) an unavailable day is grey at full strength; a day outside the month keeps the text colour, since it can be picked.
 * - In forced colors (Windows contrast themes) the arrows take the text colour around them, and an arrow that stops is grey at full strength.
 * - Accessibility: A `grid` named by its month and year, each day a button named by its full date in the locale, with the visible number as a word ("Monday, October 26, 2026") so voice control can say it; the grid is one Tab stop, arrow keys move by day and week, Home moves to the start of the week and PageUp or PageDown to another month (arrows mirror in right-to-left); the previous and next month buttons are named and their chevrons are hidden from assistive tech.
 */
export function Calendar({ className, classNames, weekStartsOn = 1, showOutsideDays = true, labels, locale, ...props }: CalendarProps) {
  const dir = useDirection()
  const language = useLanguage()
  return (
    <DayPicker
      dir={dir}
      data-slot="calendar"
      locale={locale ?? language?.calendar}
      weekStartsOn={weekStartsOn}
      showOutsideDays={showOutsideDays}
      className={cn('w-fit max-w-full p-3 text-fg', className)}
      components={{ Chevron }}
      labels={{ labelDayButton, ...labels }}
      classNames={mergeClassNames({
        months: 'relative',
        month_caption: 'mb-2 flex h-control-sm items-center pe-16 text-small font-semibold',
        caption_label: 'inline-flex items-center gap-1',
        dropdowns: 'flex items-center gap-1',
        dropdown_root:
          `relative inline-flex h-control-sm items-center rounded-sm px-1.5 hover:bg-surface-2 ${focusWithinRing} data-[disabled=true]:opacity-50`,
        dropdown: 'absolute inset-0 w-full cursor-pointer appearance-none opacity-0',
        nav: 'absolute end-0 top-0 flex items-center gap-1',
        button_previous: navButton,
        button_next: navButton,
        month_grid: 'border-separate border-spacing-x-0 border-spacing-y-0.5 text-center',
        weekday: 'py-1 text-micro font-normal text-fg-muted',
        day: 'p-0 text-center',
        day_button: dayButton,
        today: [
          '[&>button]:relative [&>button]:font-semibold',
          '[&>button]:after:absolute [&>button]:after:bottom-1 [&>button]:after:left-1/2 [&>button]:after:size-1 [&>button]:after:-translate-x-1/2 [&>button]:after:rounded-full [&>button]:after:bg-primary',
          '[&[data-selected]>button]:after:bg-primary-fg',
        ].join(' '),
        outside: '[&>button]:text-fg-muted',
        disabled: '[&>button]:cursor-not-allowed [&>button]:opacity-40',
        hidden: 'invisible',
        selected: '[&>button]:bg-primary [&>button]:font-semibold [&>button]:text-primary-fg [&>button]:enabled:hover:bg-primary-hover [&>button]:enabled:active:bg-primary-press',
        range_start: 'ds-range-start [&:not(.ds-range-end)>button]:rounded-e-none',
        range_end: 'ds-range-end [&:not(.ds-range-start)>button]:rounded-s-none',
        // The doubled class outranks `selected` and `today`, which style the same day.
        range_middle: [
          'ds-range-middle [&.ds-range-middle>button]:rounded-none [&.ds-range-middle>button]:bg-primary-soft [&.ds-range-middle>button]:font-normal',
          '[&.ds-range-middle>button]:text-primary-soft-fg [&.ds-range-middle>button]:enabled:hover:bg-primary-soft [&.ds-range-middle>button]:enabled:active:bg-primary-soft [&.ds-range-middle[data-selected]>button]:after:bg-primary-soft-fg',
        ].join(' '),
      }, classNames)}
      {...props}
    />
  )
}

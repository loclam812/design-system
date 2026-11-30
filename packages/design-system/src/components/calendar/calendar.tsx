import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from 'lucide-react'
import { DayPicker, type DayPickerProps, type PropsBase } from 'react-day-picker'
import { cn } from '../../lib/cn.js'

export type CalendarProps = DayPickerProps

/** Calendar options a picker lets the caller set; the picker owns mode, selection and `required`. */
export type CalendarOptions = Omit<PropsBase, 'mode'>

const chevrons = { up: ChevronUp, down: ChevronDown, left: ChevronLeft, right: ChevronRight }

function Chevron({ orientation = 'right' }: { orientation?: keyof typeof chevrons }) {
  const Icon = chevrons[orientation]
  return <Icon className={orientation === 'down' ? 'size-3.5 text-fg-muted' : 'size-4'} aria-hidden />
}

const navButton =
  'inline-flex size-control-sm cursor-pointer items-center justify-center rounded-sm text-fg hover:bg-surface-2 disabled:cursor-not-allowed aria-disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring'

const dayButton = [
  'size-8 cursor-pointer rounded-sm text-[13px] tabular-nums text-fg hover:bg-surface-2',
  'focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring',
].join(' ')

function mergeClassNames(base: Record<string, string>, extra: CalendarProps['classNames']) {
  const merged = { ...base }
  for (const [key, value] of Object.entries(extra ?? {})) merged[key] = cn(base[key], value)
  return merged
}

/**
 * Rules:
 * - The week starts on Monday.
 * - Pass a `locale` to localise month and weekday names; the week start stays Monday unless `weekStartsOn` is set.
 * - Selected values are local calendar dates (midnight in the user's time zone). Never serialise them with `toISOString()`; use `toLocalDateString` from date-picker.
 * - Today has a dot under the number (light on a filled day, dark inside a range), the selected day a primary fill, and days outside the month are muted.
 */
export function Calendar({ className, classNames, weekStartsOn = 1, showOutsideDays = true, ...props }: CalendarProps) {
  return (
    <DayPicker
      data-slot="calendar"
      weekStartsOn={weekStartsOn}
      showOutsideDays={showOutsideDays}
      className={cn('w-fit max-w-full p-3 text-fg', className)}
      components={{ Chevron }}
      classNames={mergeClassNames({
        months: 'relative',
        month_caption: 'mb-2 flex h-control-sm items-center pr-16 text-small font-semibold',
        caption_label: 'inline-flex items-center gap-1',
        dropdowns: 'flex items-center gap-1',
        dropdown_root:
          'relative inline-flex h-control-sm items-center rounded-sm px-1.5 hover:bg-surface-2 has-focus-visible:ring-3 has-focus-visible:ring-ring data-[disabled=true]:opacity-50',
        dropdown: 'absolute inset-0 w-full cursor-pointer appearance-none opacity-0',
        nav: 'absolute right-0 top-0 flex items-center gap-1',
        button_previous: navButton,
        button_next: navButton,
        month_grid: 'border-separate border-spacing-x-0 border-spacing-y-0.5 text-center',
        weekday: 'py-1 text-[11px] font-normal text-fg-muted',
        day: 'p-0 text-center',
        day_button: dayButton,
        today: [
          '[&>button]:relative [&>button]:font-semibold',
          '[&>button]:after:absolute [&>button]:after:bottom-1 [&>button]:after:left-1/2 [&>button]:after:size-1 [&>button]:after:-translate-x-1/2 [&>button]:after:rounded-full [&>button]:after:bg-primary',
          '[&[data-selected]>button]:after:bg-primary-fg',
        ].join(' '),
        outside: '[&>button]:text-fg-muted [&>button]:opacity-55',
        disabled: '[&>button]:cursor-not-allowed [&>button]:opacity-40 [&>button]:hover:bg-transparent',
        hidden: 'invisible',
        selected: '[&>button]:bg-primary [&>button]:font-semibold [&>button]:text-primary-fg [&>button]:hover:bg-primary-hover',
        range_start: 'ds-range-start [&:not(.ds-range-end)>button]:rounded-r-none',
        range_end: 'ds-range-end [&:not(.ds-range-start)>button]:rounded-l-none',
        range_middle:
          '[&>button]:rounded-none [&>button]:bg-primary-soft! [&>button]:font-normal! [&>button]:text-primary-soft-fg! [&>button]:hover:bg-primary-soft! [&>button]:after:bg-primary-soft-fg!',
      }, classNames)}
      {...props}
    />
  )
}

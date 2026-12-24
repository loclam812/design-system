import { Clock } from 'lucide-react'
import { type ComponentProps, type KeyboardEvent, useRef, useState } from 'react'
import { cn } from '../../lib/cn.js'
import { inlineKey, useDirection } from '../../lib/direction.js'
import { focusRing } from '../../lib/focus.js'
import { Popover, PopoverContent, PopoverTrigger } from '../popover/popover.js'
import { selectTriggerClasses } from '../select/select.js'

const toHHmm = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`

const toMinutes = (time: string) => {
  const [hours = 0, minutes = 0] = time.split(':').map(Number)
  return hours * 60 + minutes
}

export function timeSlots(start: string, end: string, stepMinutes: number): string[] {
  if (!(stepMinutes > 0)) throw new RangeError('stepMinutes must be greater than 0')
  if (toMinutes(start) > toMinutes(end)) throw new RangeError('start must not be after end')
  const slots: string[] = []
  for (let t = toMinutes(start); t <= toMinutes(end); t += stepMinutes) slots.push(toHHmm(t))
  return slots
}

export interface TimePickerProps extends Omit<ComponentProps<'button'>, 'value' | 'defaultValue' | 'name' | 'children'> {
  slots: string[]
  disabledSlots?: string[]
  /** Controlled when not `undefined`; `null` is controlled and empty. */
  value?: string | null
  /** Initial value for uncontrolled use. Ignored when `value` is not `undefined`. */
  defaultValue?: string
  /** Renders a hidden input with the value as `HH:mm` so it submits with a form. */
  name?: string
  onValueChange?: (slot: string) => void
  placeholder?: string
  labels?: { booked?: (slot: string) => string; slots?: string }
}

/**
 * Rules:
 * - Shows real slots, not a free clock. Booked slots are visible but disabled and struck through, so people see why a time is missing.
 * - Slot length comes from what is being booked (15 minutes in the demo).
 * - Times use 24-hour format, tabular figures.
 * - Arrow keys move between free slots (left and right by one, up and down by a row; ← → swap in right-to-left inside DirectionProvider), Home and End jump to the first and last free slot.
 * - In forced colors (Windows contrast themes) the open trigger keeps a focus outline until a part inside the popup shows keyboard focus.
 * - In forced colors (Windows contrast themes) the chosen slot is filled; a booked chosen one has a grey edge.
 * - In forced colors (Windows contrast themes) the placeholder is in the disabled colour, so it does not read as a picked value.
 * - In forced colors (Windows contrast themes) an invalid trigger has a 2px border; a valid one has 1px.
 * - In forced colors (Windows contrast themes) the clock icon takes the text colour of the trigger.
 * - Accessibility: the trigger is a `combobox` with `aria-haspopup="dialog"` and `aria-expanded`, named by `aria-label`, `aria-labelledby` or the Field label; opening puts focus on the selected slot, else the first free one; the slots are a `listbox` named "Time slots" (`labels.slots`) of `option` buttons with `aria-selected`, one Tab stop; the arrow keys, Home and End move between free slots; a booked slot is `disabled`, named "09:00 booked" (`labels.booked`) and struck through, so it is not colour alone; Escape closes and returns focus to the trigger; the clock icon is hidden.
 */
export function TimePicker(allProps: TimePickerProps) {
  const {
    slots,
    disabledSlots = [],
    value: valueProp,
    defaultValue,
    name,
    onValueChange,
    placeholder = 'Pick a time',
    labels,
    disabled,
    className,
    ...props
  } = allProps
  const [open, setOpen] = useState(false)
  const [internal, setInternal] = useState(defaultValue)
  const value = (valueProp !== undefined ? valueProp : internal) ?? undefined
  const direction = useDirection()
  const listRef = useRef<HTMLDivElement>(null)
  const bookedLabel = labels?.booked ?? ((slot: string) => `${slot} booked`)
  const isFree = (slot: string | undefined): slot is string => slot !== undefined && !disabledSlots.includes(slot)
  const tabStop = isFree(value) && slots.includes(value) ? value : slots.find(isFree)

  function move(from: number, step: number) {
    for (let i = from + step; i >= 0 && i < slots.length; i += step) if (isFree(slots[i])) return i
    return from
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const columns = getComputedStyle(event.currentTarget).gridTemplateColumns.split(' ').filter((track) => track.endsWith('px')).length || 4
    const current = slots.indexOf(document.activeElement?.textContent ?? '')
    const key = inlineKey(event.key, direction)
    const targets: Record<string, number> = {
      ArrowRight: move(current, 1),
      ArrowLeft: move(current, -1),
      ArrowDown: move(current, columns),
      ArrowUp: move(current, -columns),
      Home: slots.findIndex(isFree),
      End: slots.findLastIndex(isFree),
    }
    const target = targets[key]
    if (current < 0 || target === undefined) return
    event.preventDefault()
    listRef.current?.querySelectorAll<HTMLElement>('[role="option"]')[target]?.focus()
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
            data-slot="time-picker-trigger"
            data-placeholder={value ? undefined : ''}
            disabled={disabled}
            className={cn(selectTriggerClasses, 'tabular-nums', className)}
            {...props}
          >
            <span>{value || placeholder}</span>
            <Clock className="size-4 shrink-0 text-fg-muted" aria-hidden />
          </button>
        </PopoverTrigger>
        <PopoverContent
          className="@container w-(--radix-popover-trigger-width) p-1.5"
          onOpenAutoFocus={(event) => {
            event.preventDefault()
            listRef.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus()
          }}
        >
          <div
            ref={listRef}
            role="listbox"
            aria-label={labels?.slots ?? 'Time slots'}
            className="grid grid-cols-2 gap-1 @min-[13rem]:grid-cols-4"
            onKeyDown={onKeyDown}
          >
            {slots.map((slot) => {
              const booked = !isFree(slot)
              return (
                <button
                  key={slot}
                  type="button"
                  role="option"
                  data-slot="time-picker-slot"
                  aria-selected={slot === value}
                  tabIndex={slot === tabStop ? 0 : -1}
                  disabled={booked}
                  title={booked ? bookedLabel(slot) : undefined}
                  aria-label={booked ? bookedLabel(slot) : undefined}
                  className={cn(
                    'h-[calc(var(--spacing-control-sm)-2px)] rounded-sm border border-border bg-surface text-small tabular-nums text-fg hover:bg-surface-2',
                    focusRing,
                    'aria-selected:border-primary aria-selected:bg-primary aria-selected:font-semibold aria-selected:text-primary-fg aria-selected:hover:bg-primary-hover',
                    'cursor-pointer disabled:cursor-not-allowed disabled:border-transparent disabled:bg-surface-2 disabled:text-fg-muted disabled:line-through disabled:hover:bg-surface-2',
                  )}
                  onClick={() => {
                    setInternal(slot)
                    onValueChange?.(slot)
                    setOpen(false)
                  }}
                >
                  {slot}
                </button>
              )
            })}
          </div>
        </PopoverContent>
      </Popover>
      {name && <input type="hidden" name={name} value={value ?? ''} disabled={disabled} />}
    </>
  )
}

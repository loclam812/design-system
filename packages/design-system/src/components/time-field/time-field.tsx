import { type ComponentProps, type KeyboardEvent, useRef, useState } from 'react'
import { cn } from '../../lib/cn.js'
import { useDirection } from '../../lib/direction.js'
import { useWords } from '../../lib/language.js'
import { Input } from '../input/input.js'
import { isTime, readTime } from './time-text.js'

export interface TimeFieldProps extends Omit<ComponentProps<'input'>, 'value' | 'defaultValue' | 'onChange' | 'type' | 'step' | 'min' | 'max'> {
  /** `HH:mm`, `null` when empty, or the text as typed when it is not a time (`isTime` tells them apart). */
  value?: string | null
  defaultValue?: string
  /** Called on every keystroke and step that changes what the field reads as. */
  onValueChange?: (value: string | null) => void
  /** Minutes an arrow key moves the time by. */
  step?: number
  /** `HH:mm`; any other form, such as "9:00" or "08:00:00", is ignored. */
  min?: string
  /** `HH:mm`; any other form is ignored. */
  max?: string
}

const reading = (text: string) => (text.trim() ? (readTime(text) ?? text) : null)
const toMinutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3))
const toTime = (minutes: number) => [Math.floor(minutes / 60), minutes % 60].map((part) => String(part).padStart(2, '0')).join(':')

/**
 * A typed 24-hour time: raw while typing, written `HH:mm` on blur and Enter, stepped with the arrow keys.
 *
 * Rules:
 * - Use it for a time that is not one of a set of slots, such as opening hours or a reminder; for bookable slots, a TimePicker.
 * - It accepts "9", "930", "0930", "9:30", "09.30" and "9 30", and writes `09:30` on blur and Enter; Enter still submits the form.
 * - The value is `HH:mm`, `null` when empty, or the text as typed when it is not a time: `isTime(value)` tells them apart. Keep in `value` whatever `onValueChange` reports, a text that is not a time included: on leaving the field or Enter, a typed time the product did not take over is replaced by `value`, or emptied when `value` is `null`. A new time or `null` in `value` replaces the text; a new text that is not a time is not shown.
 * - The Field's help text gives the format with an example ("24-hour, e.g. 09:30"), because the placeholder disappears on the first key; translate `placeholder` (`hh:mm` by default).
 * - What people typed stays; the Field shows the error on submit, in the product's words ("Enter a time like 09:30", "Choose a time from 08:00").
 * - ↑ ↓ move the time by `step` minutes (1 by default), Shift ten steps, and never pass `min`, `max`, 00:00 or 23:59; from an empty or unreadable field the first press writes `min`, else 00:00. A typed time outside `min` and `max` is reported as that time, so the product's check names the limit.
 * - Wrap it in FieldControl like any field; `name` submits `HH:mm`, the text as typed when it is not a time, or an empty string.
 * - Times use 24-hour format, tabular figures.
 * - In forced colors (Windows contrast themes) an invalid field has a 2px border; a valid one has 1px.
 * - Accessibility: A text input with `role="spinbutton"`, named by a Field label or `aria-label` (the placeholder is not a name), exposing `aria-valuenow`, `aria-valuemin` and `aria-valuemax` in minutes after midnight (`aria-valuenow` is left out when empty or not a time) and `aria-valuetext` (the shown text); ↑ ↓ step, Shift with them ten steps, Enter writes the time out and submits the form; a disabled or read-only field does not step.
 */
export function TimeField({
  value,
  defaultValue,
  onValueChange,
  step = 1,
  min,
  max,
  name,
  disabled,
  readOnly,
  placeholder,
  className,
  onBlur,
  onKeyDown,
  ...props
}: TimeFieldProps) {
  const given = useWords('TimeField')
  placeholder ??= given?.placeholder ?? 'hh:mm'
  const dir = useDirection()
  const [text, setText] = useState((value !== undefined ? value : defaultValue) ?? '')
  // Only a change of the prop replaces the text: a product may hold an older time while the person types.
  const [seen, setSeen] = useState(value)
  // A text nobody typed is not read again on blur.
  const typed = useRef(false)
  const current = reading(text)
  const time = isTime(current) ? current : undefined
  const minimum = isTime(min) ? toMinutes(min) : undefined
  const maximum = isTime(max) ? toMinutes(max) : undefined

  if (value !== seen) {
    setSeen(value)
    if ((value === null || isTime(value)) && value !== current) setText(value ?? '')
  }

  function change(nextText: string) {
    setText(nextText)
    const next = reading(nextText)
    if (next !== current) onValueChange?.(next)
  }

  function write() {
    // A controlled `value` the product did not move to the typed time wins, so the field never shows what is not held.
    const held = value === null || isTime(value) ? (value ?? '') : time
    if (typed.current && time && !readOnly) setText(held ?? time)
    typed.current = false
  }

  function keyDown(event: KeyboardEvent<HTMLInputElement>) {
    onKeyDown?.(event)
    if (event.defaultPrevented || readOnly) return
    if (event.key === 'Enter') return write()
    if ((event.key !== 'ArrowUp' && event.key !== 'ArrowDown') || event.altKey || event.ctrlKey || event.metaKey) return
    event.preventDefault()
    const minutes = (event.key === 'ArrowUp' ? step : -step) * (event.shiftKey ? 10 : 1)
    const next = time ? toMinutes(time) + minutes : (minimum ?? 0)
    change(toTime(Math.min(maximum ?? 23 * 60 + 59, Math.max(minimum ?? 0, next))))
  }

  return (
    <>
      <Input
        type="text"
        role="spinbutton"
        inputMode="numeric"
        autoComplete="off"
        // Digits and separators read left to right in every language.
        dir="ltr"
        aria-valuenow={time ? toMinutes(time) : undefined}
        aria-valuemin={minimum}
        aria-valuemax={maximum}
        aria-valuetext={text || undefined}
        value={text}
        placeholder={placeholder}
        disabled={disabled}
        readOnly={readOnly}
        onChange={(event) => {
          typed.current = true
          change(event.target.value)
        }}
        onBlur={(event) => {
          write()
          onBlur?.(event)
        }}
        onKeyDown={keyDown}
        className={cn('tabular-nums', dir === 'rtl' && 'text-end', className)}
        {...props}
      />
      {name && <input type="hidden" name={name} value={current ?? ''} disabled={disabled} />}
    </>
  )
}

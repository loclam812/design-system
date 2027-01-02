import { Minus, Plus } from 'lucide-react'
import { type ComponentProps, type KeyboardEvent, useState } from 'react'
import { cn } from '../../lib/cn.js'
import { useLabels, useLocale } from '../../lib/language.js'
import { Button } from '../button/button.js'
import { Input } from '../input/input.js'
import { InputGroup, InputGroupAddon } from '../input-group/input-group.js'

export interface NumberInputProps extends Omit<ComponentProps<'input'>, 'value' | 'defaultValue' | 'onChange' | 'type' | 'step' | 'min' | 'max'> {
  /** The number, `null` when empty, or `NaN` when the text is not a number. */
  value?: number | null
  defaultValue?: number | null
  /** Called on every keystroke and step. */
  onValueChange?: (value: number | null) => void
  /** Called on blur, Enter, and + or −: where a setting that applies on change saves. */
  onValueCommit?: (value: number | null) => void
  min?: number
  max?: number
  step?: number
  /** Fixed decimals: 2 for money, 0 for whole numbers (which also asks for the numeric keypad). Blur and Enter round the value to them. */
  decimals?: number
  /** BCP 47 tag for parsing and formatting. Defaults to the runtime locale. */
  locale?: string
  /** A unit or currency code after the number ("EUR", "kg", "days"); name it in the label too. */
  unit?: string
  /** Shows − and + buttons, for counts with a small range. */
  stepper?: boolean
  /** Names of the − and + buttons. */
  labels?: { decrease?: string; increase?: string }
}

function separators(locale?: string) {
  const parts = new Intl.NumberFormat(locale).formatToParts(123456789012.5)
  const sizes = parts.filter((part) => part.type === 'integer').map((part) => part.value.length)
  const last = sizes.at(-1) ?? 3
  return {
    group: parts.find((part) => part.type === 'group')?.value ?? ',',
    decimal: parts.find((part) => part.type === 'decimal')?.value ?? '.',
    last,
    inner: sizes.at(-2) ?? last,
  }
}

export function parseNumber(text: string, locale?: string): number | null {
  const { group, decimal, last, inner } = separators(locale)
  const signed = text.trim().replace('−', '-')
  if (!/^\s*$/.test(group) && signed.includes(group)) {
    const escaped = group.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const grouped = new RegExp(`^-?\\d{1,${Math.max(inner, last)}}(${escaped}\\d{${inner}})*${escaped}\\d{${last}}$`)
    // Thousands grouping is accepted too: people in en-IN write both 12,34,567 and 1,234,567.
    const thousands = new RegExp(`^-?\\d{1,3}(${escaped}\\d{3})+$`)
    const whole = signed.split(decimal)[0]!
    if (!grouped.test(whole) && !thousands.test(whole)) return Number.NaN
  }
  const plain = signed.replaceAll(group, '').replace(/[\s  ]/g, '').replace(decimal, '.')
  if (plain === '') return null
  return /^-?(\d+\.?\d*|\.\d+)$/.test(plain) ? Number(plain) : Number.NaN
}

const decimalsOf = (number: number) => {
  const [mantissa = '', exponent = '0'] = String(number).split('e')
  return Math.max(0, (mantissa.split('.')[1]?.length ?? 0) - Number(exponent))
}

/**
 * An exact number in the person's own format: raw while typing, formatted on blur, stepped with the arrow keys.
 *
 * Rules:
 * - Use it for exact numbers: prices, quantities, measurements, days. For an approximate value, a Slider; for 2-5 fixed values, a SegmentedControl.
 * - Shown raw while focused and formatted in the locale on blur ("1.234,50"); it accepts the locale's decimal separator. Pass `decimals` for money (2) and whole numbers (0): blur and Enter round the value to them and reports it through `onValueChange` before `onValueCommit`, so the shown and submitted numbers agree.
 * - The value is a number, `null` when empty (never 0), or `NaN` when the text is not a number. What people typed stays; the Field shows the error on submit ("Enter a number", "Enter 1 to 365").
 * - ↑ ↓ step by `step`, Shift ten steps, and never pass `min` or `max`; the scroll wheel never changes the value.
 * - `stepper` adds − and + for counts with a small range, such as seats; never for prices or measurements.
 * - The unit or currency code goes in `unit`, after the number, and in the label ("Price (EUR)").
 * - In a setting that applies on change, save in `onValueCommit` (blur, Enter, + or −) when the value is valid; otherwise put the last saved value back and say why with `toast.error`, as SettingsLayout rules.
 * - Wrap it in FieldControl like any field; `name` submits the plain number.
 * - The words of − and + come in `labels` (decrease, increase).
 * - In forced colors (Windows contrast themes) an invalid field has a 2px border; a valid one has 1px.
 * - Accessibility: A text input with `role="spinbutton"`, named by a Field label or `aria-label`, exposing `aria-valuenow` (left out when empty or not a number), `aria-valuemin`, `aria-valuemax` and `aria-valuetext` (the shown text); ↑ ↓ step, Shift with them ten steps, Enter commits; the `stepper` buttons are named by `labels` (Decrease, Increase), skipped by Tab and never take focus from the field, and disable at the limits; the unit is read only if it is in the label.
 */
export function NumberInput({
  value,
  defaultValue = null,
  onValueChange,
  onValueCommit,
  min,
  max,
  step = 1,
  decimals,
  locale,
  unit,
  stepper = false,
  labels,
  name,
  disabled,
  readOnly,
  className,
  onFocus,
  onBlur,
  onKeyDown,
  ...props
}: NumberInputProps) {
  labels = useLabels('NumberInput', labels)
  locale = useLocale(locale)
  const [uncontrolled, setUncontrolled] = useState(defaultValue)
  const [text, setText] = useState('')
  const [focused, setFocused] = useState(false)
  const current = value !== undefined ? value : uncontrolled
  const valid = current !== null && !Number.isNaN(current)
  const format = (number: number, grouping: boolean) =>
    new Intl.NumberFormat(locale, { useGrouping: grouping, minimumFractionDigits: decimals, maximumFractionDigits: decimals ?? 20 }).format(number)
  const shown = focused || (current !== null && Number.isNaN(current)) ? text : valid ? format(current, true) : ''

  function change(next: number | null, nextText: string) {
    setText(nextText)
    setUncontrolled(next)
    onValueChange?.(next)
  }

  function stepBy(count: number, commit: boolean) {
    const start = valid ? current : (min ?? 0)
    const precision = Math.max(decimals ?? decimalsOf(start), decimalsOf(step))
    const raw = Number((start + count * step).toFixed(precision))
    const next = Math.min(max ?? Infinity, Math.max(min ?? -Infinity, raw))
    change(next, format(next, false))
    if (commit) onValueCommit?.(next)
  }

  function commitRounded() {
    let committed = current
    if (valid && decimals !== undefined && !readOnly) {
      // Rounded by Intl, not toFixed, so 1.005 becomes the 1.01 the field shows.
      committed = Number(new Intl.NumberFormat('en-US', { useGrouping: false, maximumFractionDigits: decimals }).format(current))
      if (committed !== current) change(committed, format(committed, false))
    }
    onValueCommit?.(committed)
  }

  function keyDown(event: KeyboardEvent<HTMLInputElement>) {
    onKeyDown?.(event)
    if (event.defaultPrevented || readOnly) return
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault()
      stepBy((event.key === 'ArrowUp' ? 1 : -1) * (event.shiftKey ? 10 : 1), false)
    } else if (event.key === 'Enter') {
      commitRounded()
    }
  }

  const input = (
    <Input
      type="text"
      role="spinbutton"
      inputMode={decimals === 0 ? 'numeric' : 'decimal'}
      autoComplete="off"
      aria-valuenow={valid ? current : undefined}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuetext={shown || undefined}
      value={shown}
      disabled={disabled}
      readOnly={readOnly}
      onChange={(event) => change(parseNumber(event.target.value, locale), event.target.value)}
      onFocus={(event) => {
        setFocused(true)
        if (valid) setText(format(current, false))
        else if (current === null) setText('')
        onFocus?.(event)
      }}
      onBlur={(event) => {
        setFocused(false)
        commitRounded()
        onBlur?.(event)
      }}
      onKeyDown={keyDown}
      className={cn('tabular-nums', stepper && 'text-center', !unit && className)}
      {...props}
    />
  )

  const field = unit ? (
    <InputGroup className={className}>
      {input}
      <InputGroupAddon>{unit}</InputGroupAddon>
    </InputGroup>
  ) : (
    input
  )

  const locked = disabled || readOnly
  return (
    <>
      {stepper ? (
        <div data-slot="number-input" className="flex items-center gap-1.5">
          <Button variant="outline" iconOnly className="shrink-0" aria-label={labels?.decrease ?? 'Decrease'} tabIndex={-1} onMouseDown={(event) => event.preventDefault()} disabled={locked || (valid && min !== undefined && current <= min)} onClick={() => stepBy(-1, true)}>
            <Minus />
          </Button>
          {field}
          <Button variant="outline" iconOnly className="shrink-0" aria-label={labels?.increase ?? 'Increase'} tabIndex={-1} onMouseDown={(event) => event.preventDefault()} disabled={locked || (valid && max !== undefined && current >= max)} onClick={() => stepBy(1, true)}>
            <Plus />
          </Button>
        </div>
      ) : (
        field
      )}
      {name && <input type="hidden" name={name} value={valid ? String(current) : ''} disabled={disabled} />}
    </>
  )
}

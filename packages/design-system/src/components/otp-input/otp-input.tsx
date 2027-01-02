import { useRef, useState, type ChangeEvent, type ClipboardEvent, type ComponentProps, type KeyboardEvent } from 'react'
import { cn } from '../../lib/cn.js'
import { useWords } from '../../lib/language.js'
import { Spinner } from '../spinner/spinner.js'
import { controlFocusClasses } from '../input/input.js'

export type OtpInputProps = Omit<ComponentProps<'div'>, 'defaultValue' | 'onChange'> & {
  /** Number of digit boxes. Takes the length the backend issues. */
  length?: number
  /** Controlled code: contiguous digits from the first box, never longer than `length`. */
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Called with the full code as soon as every box holds a digit. */
  onComplete?: (code: string) => void
  /** Renders a hidden input with the current code so the value submits with a form. */
  name?: string
  disabled?: boolean
  /** The code is being checked: the boxes keep focus but take no typing or paste. */
  loading?: boolean
  /** Accessible name of each box. Defaults to "Digit n of N". */
  getDigitLabel?: (index: number, length: number) => string
}

const defaultDigitLabel = (index: number, length: number) => `Digit ${index + 1} of ${length}`

const sanitize = (value: string, length: number) => value.replace(/\D/g, '').slice(0, length)

/**
 * Rules:
 * - Use it for a one-time code the user receives by email, SMS or an authenticator app.
 * - The digit count comes from the backend; never guess it.
 * - A paste of the full code fills every box, so never block it; a shorter paste fills from the focused box.
 * - Label the group ("Confirmation code") with a Field label or aria-label; each box is named "Digit n of N".
 * - Never submit automatically without a visible confirmation (a button or a progress state); `loading` is that state while the code is checked.
 * - A code reads left to right in every language, so in right-to-left the boxes keep that order and sit at the start of the line, and ← → follow the boxes.
 * - `id` lands on the first box, so a Field label's `htmlFor` focuses it; the group itself takes no `id`.
 * - Show a wrong or expired code as a Field error and focus the first box by focusing the group (`ref.current?.focus()`).
 * - In forced colors (Windows contrast themes) disabled boxes are grey.
 * - In forced colors (Windows contrast themes) an invalid code box has a 2px border; a valid one has 1px.
 * - Accessibility: A `group` (name it with a Field label or `aria-label`) of single-digit inputs, each named "Digit n of N"; ← → Home and End move between boxes, Backspace and Delete edit. `aria-invalid` and `aria-required` reach every box, not the group, and `aria-describedby` reaches the group and every box; while `loading` the group is `aria-busy` and the boxes keep focus.
 */
export function OtpInput({
  length = 6,
  value,
  defaultValue = '',
  onValueChange,
  onComplete,
  name,
  disabled,
  loading,
  autoFocus,
  getDigitLabel,
  'aria-invalid': ariaInvalid,
  'aria-required': ariaRequired,
  'aria-describedby': describedBy,
  className,
  id,
  ...props
}: OtpInputProps) {
  const given = useWords('OtpInput')
  getDigitLabel ??= given?.getDigitLabel ?? defaultDigitLabel
  const [inner, setInner] = useState(defaultValue)
  const code = sanitize(value ?? inner, length)
  const boxes = useRef<(HTMLInputElement | null)[]>([])

  function commit(next: string) {
    if (value === undefined) setInner(next)
    onValueChange?.(next)
    if (next.length === length && next !== code) onComplete?.(next)
  }

  function focusBox(index: number) {
    boxes.current[Math.max(0, Math.min(index, length - 1))]?.focus()
  }

  function fill(from: number, text: string) {
    const clean = sanitize(text, length - from)
    if (!clean) return
    const start = Math.min(from, code.length)
    commit(sanitize(code.slice(0, start) + clean + code.slice(start + clean.length), length))
    focusBox(start + clean.length)
  }

  function remove(index: number) {
    if (index < 0 || index >= code.length) return
    commit(code.slice(0, index) + code.slice(index + 1))
  }

  function keyDown(index: number, event: KeyboardEvent<HTMLInputElement>) {
    if (loading) return
    const target = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: length - 1 }[event.key]
    if (target !== undefined) {
      event.preventDefault()
      focusBox(target)
    } else if (event.key === 'Delete' || (event.key === 'Backspace' && code[index])) {
      event.preventDefault()
      remove(index)
    } else if (event.key === 'Backspace' && index > 0) {
      event.preventDefault()
      remove(Math.min(index, code.length) - 1)
      focusBox(index - 1)
    }
  }

  function change(index: number, event: ChangeEvent<HTMLInputElement>) {
    if (loading) return
    const text = event.target.value
    if (text === '') return remove(index)
    const { inputType, data } = event.nativeEvent as InputEvent
    const typed = inputType === 'insertText' && data ? data : sanitize(text, length).length >= length ? text : text.slice(-1)
    fill(index, typed)
  }

  function paste(index: number, event: ClipboardEvent<HTMLInputElement>) {
    if (loading) return
    event.preventDefault()
    const text = event.clipboardData.getData('text')
    fill(sanitize(text, length + 1).length === length ? 0 : index, text)
  }

  return (
    <div
      data-slot="otp-input"
      role="group"
      dir="ltr"
      tabIndex={-1}
      aria-describedby={describedBy}
      aria-busy={loading || undefined}
      className={cn('flex items-center gap-2 outline-none rtl:justify-end', className)}
      onFocus={(event) => {
        if (event.target === event.currentTarget) focusBox(0)
      }}
      {...props}
    >
      {Array.from({ length }, (_, index) => (
        <input
          key={index}
          type="text"
          ref={(node) => {
            boxes.current[index] = node
          }}
          id={index === 0 ? id : undefined}
          aria-label={getDigitLabel(index, length)}
          aria-invalid={ariaInvalid}
          aria-required={ariaRequired}
          aria-describedby={describedBy}
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete={index === 0 ? 'one-time-code' : 'off'}
          autoFocus={index === 0 ? autoFocus : undefined}
          maxLength={length}
          disabled={disabled}
          readOnly={loading}
          value={code[index] ?? ''}
          className={cn(
            'h-control-lg w-control min-w-0 cursor-text rounded-md border border-border-strong bg-surface p-0 text-center font-display text-h2 tabular-nums text-fg transition-colors',
            controlFocusClasses,
            'disabled:cursor-not-allowed disabled:bg-surface-2 disabled:text-fg-muted',
          )}
          onChange={(e) => change(index, e)}
          onKeyDown={(e) => keyDown(index, e)}
          onPaste={(e) => paste(index, e)}
          onFocus={(e) => e.target.select()}
        />
      ))}
      {loading && <Spinner className="text-fg-muted" />}
      {name && <input type="hidden" name={name} value={code} disabled={disabled} />}
    </div>
  )
}

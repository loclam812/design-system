import { Eye, EyeOff, X } from 'lucide-react'
import { useContext, useEffect, useMemo, useRef, useState, type ComponentProps } from 'react'
import { PasswordRevealContext } from '../input/input.js'
import { cn } from '../../lib/cn.js'
import { useWords } from '../../lib/language.js'
import { Button, type ButtonNativeProps } from '../button/button.js'

/**
 * Rules:
 * - A leading icon says what the field is for (search, phone). It is never the only label.
 * - The clear button appears only when the field has a value.
 * - Units sit inside the field, on the right (kg, mmHg), so the number stays a plain number.
 * - The label names the unit too ("Weight (kg)"); the addon is visual only and hidden from assistive tech.
 * - Use either a clear button or a unit addon, not both: they share the right edge.
 * - After Clear, focus returns to the input.
 * - A character count shows when a limit exists; it replaces nothing and sits in the message slot.
 * - The password toggle goes only on password fields, after the library Input (a raw input does not react). Never start with the password revealed.
 * - The toggle keeps one label ("Show password"); its pressed state, not a changing name, says whether the password is visible.
 * - In forced colors (Windows contrast themes) icons take the text colour around them.
 * - In forced colors (Windows contrast themes) the show and hide button of a disabled password field is grey at full strength.
 * - Accessibility: The icon and unit addon are hidden from assistive tech, so the field's own label names it (with the unit); the clear button is named "Clear" and returns focus to the input; the password toggle keeps one name, exposes its state with `aria-pressed`, is disabled with its input and hides the password again on submit.
 */
export function InputGroup({ className, ...props }: ComponentProps<'div'>) {
  const [revealed, setRevealed] = useState(false)
  const [inputDisabled, setInputDisabled] = useState(false)
  const reveal = useMemo(() => ({ revealed, setRevealed, inputDisabled, setInputDisabled }), [revealed, inputDisabled])
  return (
    <PasswordRevealContext.Provider value={reveal}>
    <div
      data-slot="input-group"
      className={cn(
        'relative flex w-full items-center',
        '[&:has([data-slot=input-group-icon])_input]:ps-9',
        '[&:has([data-slot=input-group-clear])_input]:pe-9',
        '[&:has([data-slot=input-group-password-toggle])_input]:pe-9',
        '[&:has([data-slot=input-group-addon])_input]:pe-10',
        className,
      )}
      {...props}
    />
    </PasswordRevealContext.Provider>
  )
}

export function InputGroupIcon({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span
      data-slot="input-group-icon"
      aria-hidden="true"
      className={cn('pointer-events-none absolute start-3 flex text-fg-muted [&_svg]:size-4', className)}
      {...props}
    />
  )
}

export function InputGroupAddon({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span
      data-slot="input-group-addon"
      aria-hidden="true"
      className={cn('pointer-events-none absolute end-3 text-small text-fg-muted', className)}
      {...props}
    />
  )
}

export interface InputGroupClearProps extends Omit<ButtonNativeProps, 'value' | 'onClick'> {
  /** The controlled value of the input; the button renders only when it is not empty. */
  value: string
  onClear: () => void
}

export function InputGroupClear({ value, onClear, className, 'aria-label': label, ...props }: InputGroupClearProps) {
  const given = useWords('InputGroupClear')
  label ??= given?.label ?? 'Clear'
  if (!value) return null
  return (
    <Button
      data-slot="input-group-clear"
      variant="ghost"
      size="sm"
      iconOnly
      aria-label={label}
      className={cn('absolute end-[3px] text-fg-muted', className)}
      onClick={(event) => {
        event.currentTarget.closest<HTMLElement>('[data-slot=input-group]')?.querySelector('input')?.focus()
        onClear()
      }}
      {...props}
    >
      <X />
    </Button>
  )
}

export interface InputGroupPasswordToggleProps extends Omit<ButtonNativeProps, 'onClick' | 'children' | 'aria-label' | 'aria-pressed' | 'type'> {
  /** The accessible name; it stays constant and `aria-pressed` carries the state. */
  label?: string
}

export function InputGroupPasswordToggle({ label, className, ...props }: InputGroupPasswordToggleProps) {
  const given = useWords('InputGroupPasswordToggle')
  label ??= given?.label ?? 'Show password'
  const reveal = useContext(PasswordRevealContext)
  const ref = useRef<HTMLButtonElement>(null)
  const setRevealed = reveal?.setRevealed
  useEffect(() => {
    const form = ref.current?.closest('form')
    if (!form || !setRevealed) return
    const hide = () => setRevealed(false)
    form.addEventListener('submit', hide)
    return () => form.removeEventListener('submit', hide)
  }, [setRevealed])
  const revealed = reveal?.revealed ?? false
  return (
    <Button
      ref={ref}
      variant="ghost"
      size="sm"
      iconOnly
      className={cn('absolute end-[3px] text-fg-muted', className)}
      disabled={reveal?.inputDisabled}
      {...props}
      data-slot="input-group-password-toggle"
      type="button"
      aria-label={label}
      aria-pressed={revealed}
      onMouseDown={(event) => event.preventDefault()}
      onClick={() => reveal?.setRevealed(!revealed)}
    >
      {revealed ? <EyeOff /> : <Eye />}
    </Button>
  )
}

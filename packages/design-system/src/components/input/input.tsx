import { createContext, useContext, useEffect, type ComponentProps } from 'react'
import { cn } from '../../lib/cn.js'
import { focusRing } from '../../lib/focus.js'

/** The library's focus glow for text-entry and trigger controls. Pass it to `cn()`; do not mutate or override it per product. */
export const controlFocusClasses =
  `${focusRing} focus-visible:border-primary aria-invalid:border-danger aria-invalid:focus-visible:ring-danger-ring aria-invalid:focus-visible:shadow-none`

/** A stronger border on hover for triggers (Select, Combobox, pickers). In :where() so invalid, focus and open borders still win. */
export const triggerHoverClasses = '[&:where(:enabled:hover)]:border-fg-muted'

const controlClasses = [
  'w-full rounded-md border border-border-strong bg-surface text-body text-fg placeholder:text-fg-muted',
  'transition-colors',
  // Buttons match :read-only too, so text fields carry their own hover selector.
  '[&:where(:enabled:not(:read-only):hover)]:border-fg-muted',
  controlFocusClasses,
  'enabled:read-only:border-dashed enabled:read-only:bg-transparent',
  'disabled:cursor-not-allowed disabled:bg-surface-2 disabled:text-fg-muted',
]

export interface PasswordRevealState {
  revealed: boolean
  setRevealed: (next: boolean) => void
  inputDisabled: boolean
  setInputDisabled: (next: boolean) => void
}

export const PasswordRevealContext = createContext<PasswordRevealState | null>(null)

/**
 * Rules:
 * - Disabled means it cannot change right now; the field's help text says why.
 * - Every focusable part has the same focus: a 2px ring with a soft glow, drawn inside where an edge would clip the glow. It is the library's signature; do not override it per product. A custom focusable element takes `focusRing`.
 * - In forced colors (Windows contrast themes) an invalid field has a 2px border; a valid one has 1px.
 * - Accessibility: A native `input` or `textarea`, so its role, keys and `disabled` or `readonly` states are the browser's; it needs a name from a Field label or `aria-label` (a placeholder is not a name); `aria-invalid` is passed through and turns the border red.
 */
export type InputProps = ComponentProps<'input'>

export function Input({ className, type = 'text', ...props }: InputProps) {
  const reveal = useContext(PasswordRevealContext)
  const isPassword = type === 'password'
  const setInputDisabled = reveal?.setInputDisabled
  const disabled = !!props.disabled
  useEffect(() => {
    if (isPassword) setInputDisabled?.(disabled)
  }, [isPassword, disabled, setInputDisabled])
  const shownType = isPassword && reveal?.revealed ? 'text' : type
  return <input data-slot="input" type={shownType} className={cn(controlClasses, 'h-control px-3', className)} {...props} />
}

export type TextareaProps = ComponentProps<'textarea'>

export function Textarea({ className, ...props }: TextareaProps) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(controlClasses, 'min-h-21 resize-y px-3 py-2', className)}
      {...props}
    />
  )
}

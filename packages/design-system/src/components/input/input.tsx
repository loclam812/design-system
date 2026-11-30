import { createContext, useContext, useEffect, type ComponentProps } from 'react'
import { cn } from '../../lib/cn.js'

/** The library's focus glow for text-entry and trigger controls. Pass it to `cn()`; do not mutate or override it per product. */
export const controlFocusClasses =
  'focus-visible:outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:shadow-[0_0_0_7px_var(--glow)] aria-invalid:border-danger aria-invalid:focus-visible:ring-danger-ring aria-invalid:focus-visible:shadow-none'

const controlClasses = [
  'w-full rounded-md border border-border-strong bg-surface text-body text-fg placeholder:text-fg-muted',
  'transition-colors',
  controlFocusClasses,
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
 * - The focus glow is the library's signature; do not override it per product.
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

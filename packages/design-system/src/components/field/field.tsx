import { CircleX } from 'lucide-react'
import { Slot } from 'radix-ui'
import { createContext, type ComponentProps, type ReactNode, use, useId, useLayoutEffect, useState } from 'react'
import { cn } from '../../lib/cn.js'
import { Label } from '../label/label.js'

interface FieldContextValue {
  controlId: string
  labelId: string
  messageId: string
  hasLabel: boolean
  setHasLabel: (value: boolean) => void
  error?: ReactNode
  help?: ReactNode
  required?: boolean
  disabled?: boolean
}

const FieldContext = createContext<FieldContextValue | null>(null)

function useField() {
  const context = use(FieldContext)
  if (!context) throw new Error('Field parts must be rendered inside <Field>')
  return context
}

export interface FieldProps extends Omit<ComponentProps<'div'>, 'children'> {
  children: ReactNode
  /** Replaces the help text in the same slot and marks the control invalid. */
  error?: ReactNode
  help?: ReactNode
  required?: boolean
  disabled?: boolean
}

/**
 * One label, one control and one message. Field only renders state; when to validate belongs to the
 * product's form library.
 *
 * FieldControl sets `aria-required`, not the native `required` attribute: forms validate in JS with `noValidate`,
 * and `required` is invalid on non-input controls such as a Radix select trigger.
 *
 * Rules:
 * - One message mode for every form: the slot under the control collapses to zero height when empty and grows open when a help or error message appears.
 * - Errors replace the help text in the same slot.
 * - Keep error text to one line, about 50 characters.
 * - Validate on submit. After that, re-check the fields that show an error on every keystroke, so the error clears as soon as the input is fixed.
 * - On submit with errors, focus moves to the first invalid field. Long forms (taller than one screen) also get an error summary at the top that links to each field.
 * - Disabled means it cannot change right now; the help text says why.
 * - Spacing: 6px label to control, 6px control to message when one shows, 16px between fields.
 */
export function Field({ className, error, help, required, disabled, children, ...props }: FieldProps) {
  const id = useId()
  const [hasLabel, setHasLabel] = useState(false)
  const value: FieldContextValue = {
    controlId: `${id}-control`,
    labelId: `${id}-label`,
    messageId: `${id}-message`,
    hasLabel,
    setHasLabel,
    error,
    help,
    required,
    disabled,
  }
  return (
    <FieldContext value={value}>
      <div data-slot="field" data-invalid={error ? '' : undefined} className={cn('flex min-w-0 flex-col gap-1.5', className)} {...props}>
        {children}
      </div>
    </FieldContext>
  )
}

/** Visible label bound to the control. */
export function FieldLabel({ className, ...props }: ComponentProps<typeof Label>) {
  const { controlId, labelId, required, setHasLabel } = useField()
  useLayoutEffect(() => {
    setHasLabel(true)
    return () => setHasLabel(false)
  }, [setHasLabel])
  return <Label data-slot="field-label" id={labelId} htmlFor={controlId} required={required} className={className} {...props} />
}

/**
 * Wraps the single control. It owns `id`, `aria-labelledby`, `aria-describedby`, `aria-invalid` and
 * `aria-required`; do not set them on the child. `aria-labelledby` names controls that a `<label for>`
 * cannot reach (a radiogroup, a slider thumb, a combobox trigger whose text is its value).
 */
export function FieldControl({ children, ...props }: ComponentProps<typeof Slot.Root> & Pick<ComponentProps<'input'>, 'disabled'>) {
  const { controlId, labelId, messageId, hasLabel, error, help, required, disabled } = useField()
  const hasMessage = Boolean(error || help)
  return (
    <Slot.Root
      id={controlId}
      aria-labelledby={hasLabel ? labelId : undefined}
      aria-describedby={hasMessage ? messageId : undefined}
      aria-invalid={error ? true : undefined}
      aria-required={required || undefined}
      disabled={disabled}
      {...props}
    >
      {children}
    </Slot.Root>
  )
}

/** The one message slot: error, else help, else collapsed to zero height. */
export function FieldMessage({ className, ...props }: Omit<ComponentProps<'div'>, 'children'>) {
  const { messageId, error, help } = useField()
  const open = Boolean(error || help)
  return (
    <div
      data-slot="field-message"
      id={messageId}
      data-state={open ? 'open' : 'closed'}
      className={cn(
        'grid transition-[grid-template-rows,opacity,margin] duration-(--duration-200) ease-(--ease-enter) motion-reduce:transition-none',
        open ? 'grid-rows-[1fr] opacity-100' : '-mt-1.5 grid-rows-[0fr] opacity-0',
        className,
      )}
      {...props}
    >
      <div
        className={cn(
          'flex min-h-0 items-center gap-1.5 overflow-hidden text-caption font-normal leading-[18px]',
          error ? 'text-danger-soft-fg' : 'text-fg-muted',
          '[&_svg]:size-3.5 [&_svg]:shrink-0',
        )}
      >
        {error ? <><CircleX aria-hidden="true" />{error}</> : help}
      </div>
    </div>
  )
}

export interface FieldGroupProps extends ComponentProps<'div'> {
  orientation?: 'horizontal' | 'vertical'
}

/** Lays fields out with 16px between columns and 16px between rows. */
export function FieldGroup({ className, orientation = 'horizontal', ...props }: FieldGroupProps) {
  return (
    <div
      data-slot="field-group"
      data-orientation={orientation}
      className={cn(
        'grid w-full gap-x-4 gap-y-4',
        orientation === 'horizontal'
          ? 'grid-cols-[repeat(auto-fit,minmax(min(100%,220px),1fr))]'
          : 'max-w-[420px] grid-cols-1',
        className,
      )}
      {...props}
    />
  )
}

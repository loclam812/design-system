import { CircleCheck, CircleX, TriangleAlert } from 'lucide-react'
import { Slot } from 'radix-ui'
import { createContext, type ComponentProps, type ReactNode, use, useId, useLayoutEffect, useState } from 'react'
import { cn } from '../../lib/cn.js'
import { useWords } from '../../lib/language.js'
import { Label } from '../label/label.js'
import { Spinner } from '../spinner/spinner.js'

interface FieldContextValue {
  controlId: string
  labelId: string
  messageId: string
  hasLabel: boolean
  setHasLabel: (value: boolean) => void
  error?: ReactNode
  warning?: ReactNode
  success?: ReactNode
  validating?: boolean
  validatingLabel: string
  busy?: boolean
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
  /** A value that is allowed but worth a second look; shown in the warning tone, never marks the field invalid. */
  warning?: ReactNode
  /** Confirms a value that passed a check, such as an address that was verified. */
  success?: ReactNode
  /** An async check is running: the slot says so and the control is marked busy. */
  validating?: boolean
  /** The validating text. Defaults to "Checking…". */
  validatingLabel?: string
  /** A save or load for this control is running: FieldControl marks the control busy. */
  busy?: boolean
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
 * - Errors replace the help text in the same slot. The slot shows one message: error, else warning, else success, else validating, else help.
 * - A warning never blocks submit and never marks the field invalid; success only confirms a check the person waited for (an address verified), never every valid field.
 * - Keep error text to one line, about 50 characters.
 * - Validate on submit. After that, re-check the fields that show an error on every keystroke, so the error clears as soon as the input is fixed.
 * - On submit with errors, focus moves to the first invalid field. Long forms (taller than one screen) also get an error summary at the top that links to each field.
 * - Disabled means it cannot change right now; the help text says why.
 * - Spacing: 6px label to control, 6px control to message when one shows, 16px between fields.
 * - Accessibility: FieldLabel is a `<label for>` and FieldControl gives the control `id`, `aria-labelledby`, `aria-describedby` (the message), `aria-invalid` for an error only, `aria-required`, and `aria-busy` while validating or busy; the message slot is a polite live region, so an error, warning or success that appears is announced; the message icons are hidden.
 */
export function Field({ className, error, warning, success, validating, validatingLabel, busy, help, required, disabled, children, ...props }: FieldProps) {
  const given = useWords('Field')
  validatingLabel ??= given?.validatingLabel ?? 'Checking…'
  const id = useId()
  const [hasLabel, setHasLabel] = useState(false)
  const value: FieldContextValue = {
    controlId: `${id}-control`,
    labelId: `${id}-label`,
    messageId: `${id}-message`,
    hasLabel,
    setHasLabel,
    error,
    warning,
    success,
    validating,
    validatingLabel,
    busy,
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

/** Visible label bound to the control. `contextualHelp` (a ContextualHelp) sits after it, outside the `<label>`. */
export function FieldLabel({ className, contextualHelp, ...props }: ComponentProps<typeof Label> & { contextualHelp?: ReactNode }) {
  const { controlId, labelId, required, setHasLabel } = useField()
  useLayoutEffect(() => {
    setHasLabel(true)
    return () => setHasLabel(false)
  }, [setHasLabel])
  const label = <Label data-slot="field-label" id={labelId} htmlFor={controlId} required={required} className={className} {...props} />
  if (!contextualHelp) return label
  return <div className="flex items-center gap-1">{label}{contextualHelp}</div>
}

/**
 * Wraps the single control. It owns `id`, `aria-labelledby`, `aria-describedby`, `aria-invalid` and
 * `aria-required`; do not set them on the child. `aria-labelledby` names controls that a `<label for>`
 * cannot reach (a radiogroup, a slider thumb, a combobox trigger whose text is its value).
 */
export function FieldControl({ children, ...props }: ComponentProps<typeof Slot.Root> & Pick<ComponentProps<'input'>, 'disabled'>) {
  const { controlId, labelId, messageId, hasLabel, error, warning, success, validating, busy, help, required, disabled } = useField()
  const hasMessage = Boolean(error || warning || success || validating || help)
  return (
    <Slot.Root
      id={controlId}
      aria-labelledby={hasLabel ? labelId : undefined}
      aria-describedby={hasMessage ? messageId : undefined}
      aria-invalid={error ? true : undefined}
      aria-required={required || undefined}
      aria-busy={(validating && !error) || busy || undefined}
      disabled={disabled}
      {...props}
    >
      {children}
    </Slot.Root>
  )
}

/** The one message slot: error, else warning, else success, else validating, else help, else collapsed to zero height. */
export function FieldMessage({ className, ...props }: Omit<ComponentProps<'div'>, 'children'>) {
  const { messageId, error, warning, success, validating, validatingLabel, help } = useField()
  const tone = error ? 'error' : warning ? 'warning' : success ? 'success' : validating ? 'validating' : help ? 'help' : undefined
  const content = {
    error: <><CircleX aria-hidden="true" />{error}</>,
    warning: <><TriangleAlert aria-hidden="true" />{warning}</>,
    success: <><CircleCheck aria-hidden="true" />{success}</>,
    validating: <><Spinner className="size-3" />{validatingLabel}</>,
    help,
  }
  return (
    <div
      data-slot="field-message"
      id={messageId}
      data-state={tone ? 'open' : 'closed'}
      data-tone={tone}
      aria-live="polite"
      className={cn(
        'grid transition-[grid-template-rows,opacity,margin] duration-(--duration-200) ease-(--ease-enter) motion-reduce:transition-none',
        tone ? 'grid-rows-[1fr] opacity-100' : '-mt-1.5 grid-rows-[0fr] opacity-0',
        className,
      )}
      {...props}
    >
      <div
        className={cn(
          'flex min-h-0 items-center gap-1.5 overflow-hidden text-caption font-normal leading-[18px]',
          tone === 'error' ? 'text-danger-soft-fg' : tone === 'warning' ? 'text-warning-soft-fg' : tone === 'success' ? 'text-success-soft-fg' : 'text-fg-muted',
          '[&_svg]:size-3.5 [&_svg]:shrink-0',
        )}
      >
        {tone && content[tone]}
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

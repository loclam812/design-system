import { cva, type VariantProps } from 'class-variance-authority'
import { CircleCheck, Info, OctagonAlert, TriangleAlert } from 'lucide-react'
import { type ComponentProps, useRef, useState } from 'react'
import { cn } from '../../lib/cn.js'
import { useWords } from '../../lib/language.js'
import { CloseIconButton } from '../dialog/dialog.js'

const alertVariants = cva('flex w-full gap-3 rounded-md border border-transparent px-3.5 py-3 text-body', {
  variants: {
    variant: {
      info: 'bg-info-soft text-info-soft-fg',
      success: 'bg-success-soft text-success-soft-fg',
      warning: 'bg-warning-soft text-warning-soft-fg',
      danger: 'bg-danger-soft text-danger-soft-fg',
    },
  },
  defaultVariants: { variant: 'info' },
})

const icons = { info: Info, success: CircleCheck, warning: TriangleAlert, danger: OctagonAlert }

export interface AlertProps extends ComponentProps<'div'>, VariantProps<typeof alertVariants> {
  /**
   * Announce the alert when it appears after load. Danger and warning become role="alert";
   * info and success become role="status", which screen readers announce reliably only when the
   * element is mounted empty and filled later (use Toast otherwise). Without `live` the alert has
   * no role and is read in page order.
   */
  live?: boolean
  /** Shows a × that fades the alert out, then calls this; remove the alert there. */
  onDismiss?: () => void
  /** The ×'s accessible name. Defaults to "Dismiss". */
  dismissLabel?: string
}

/**
 * Rules:
 * - Inline and persistent, about the page or section it sits in. It never closes by itself.
 * - `onDismiss` adds a × for an alert people may hide (a tip, a notice they have read); never for one about a problem that still blocks work. After it, move focus to the next heading or control.
 * - Danger is for problems that block work, for example unsaved changes.
 * - Accessibility: A plain block with no role, read in page order; `live` makes it `role="alert"` (danger, warning) or `role="status"` (info, success), announced when it appears after load (`role="status"` reliably only when mounted empty and filled later, otherwise use Toast); the dismiss × is a button named by `dismissLabel` ("Dismiss"), a Tab stop that Enter or Space activates, and focus is not moved afterwards, so the page moves it; the icon is hidden from assistive tech.
 */
export function Alert({ className, variant = 'info', live = false, onDismiss, dismissLabel, children, ...props }: AlertProps) {
  const given = useWords('Alert')
  dismissLabel ??= given?.dismissLabel ?? 'Dismiss'
  const Icon = icons[variant ?? 'info']
  const role = live ? (variant === 'danger' || variant === 'warning' ? 'alert' : 'status') : undefined
  const [leaving, setLeaving] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const done = useRef(false)
  const finish = () => {
    if (done.current) return
    done.current = true
    onDismiss?.()
  }
  return (
    <div ref={ref} data-slot="alert" role={role} className={cn(alertVariants({ variant }), leaving && 'animate-fade-out', className)} {...props}>
      <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <div className="min-w-0 flex-1">{children}</div>
      {onDismiss && (
        <CloseIconButton
          aria-label={dismissLabel}
          className="-my-1 -me-1.5 shrink-0 text-current"
          onClick={() => {
            setLeaving(true)
            ref.current?.addEventListener('animationend', (event) => event.target === ref.current && finish())
            // The exit animation ends it; this covers a page without the theme's animations.
            setTimeout(finish, 300)
          }}
        />
      )}
    </div>
  )
}

export function AlertTitle({ className, ...props }: ComponentProps<'p'>) {
  return <p data-slot="alert-title" className={cn('mb-0.5 font-semibold', className)} {...props} />
}

export function AlertDescription({ className, ...props }: ComponentProps<'p'>) {
  return <p data-slot="alert-description" className={className} {...props} />
}

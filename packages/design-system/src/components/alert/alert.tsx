import { cva, type VariantProps } from 'class-variance-authority'
import { CircleCheck, Info, OctagonAlert, TriangleAlert } from 'lucide-react'
import type { ComponentProps } from 'react'
import { cn } from '../../lib/cn.js'

const alertVariants = cva('flex w-full gap-3 rounded-md border border-transparent px-3.5 py-3 text-body', {
  variants: {
    variant: {
      info: 'bg-primary-soft text-primary-soft-fg',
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
}

/**
 * Rules:
 * - Inline and persistent, about the page or section it sits in. It never closes by itself.
 * - Danger is for problems that block work, for example unsaved changes.
 */
export function Alert({ className, variant = 'info', live = false, children, ...props }: AlertProps) {
  const Icon = icons[variant ?? 'info']
  const role = live ? (variant === 'danger' || variant === 'warning' ? 'alert' : 'status') : undefined
  return (
    <div data-slot="alert" role={role} className={cn(alertVariants({ variant }), className)} {...props}>
      <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <div className="min-w-0">{children}</div>
    </div>
  )
}

export function AlertTitle({ className, ...props }: ComponentProps<'p'>) {
  return <p data-slot="alert-title" className={cn('mb-0.5 font-semibold', className)} {...props} />
}

export function AlertDescription({ className, ...props }: ComponentProps<'p'>) {
  return <p data-slot="alert-description" className={className} {...props} />
}

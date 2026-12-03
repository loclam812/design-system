import { Label as LabelPrimitive } from 'radix-ui'
import type { ComponentProps } from 'react'
import { cn } from '../../lib/cn.js'

export interface LabelProps extends ComponentProps<typeof LabelPrimitive.Root> {
  /** Adds a red asterisk. The control itself must carry `required`; the asterisk is hidden from assistive tech. */
  required?: boolean
}

/**
 * Rules:
 * - The label is always visible above the control. A placeholder is an example, never the label.
 * - Required fields carry a red *.
 */
export function Label({ className, required, children, ...props }: LabelProps) {
  return (
    <LabelPrimitive.Root
      data-slot="label"
      className={cn('text-small font-medium text-fg', className)}
      {...props}
    >
      {children}
      {required && <span aria-hidden="true" className="ms-0.5 text-danger">*</span>}
    </LabelPrimitive.Root>
  )
}

import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentProps } from 'react'
import { cn } from '../../lib/cn.js'

export const badgeVariants = cva(
  'inline-flex h-[22px] items-center gap-1.5 whitespace-nowrap rounded-full px-2 text-caption',
  {
    variants: {
      variant: {
        neutral: 'bg-surface-3 text-fg',
        primary: 'bg-primary-soft text-primary-soft-fg',
        info: 'bg-info-soft text-info-soft-fg',
        success: 'bg-success-soft text-success-soft-fg',
        warning: 'bg-warning-soft text-warning-soft-fg',
        danger: 'bg-danger-soft text-danger-soft-fg',
      },
    },
    defaultVariants: { variant: 'neutral' },
  },
)

export interface BadgeProps extends ComponentProps<'span'>, VariantProps<typeof badgeVariants> {
  /** Leading status dot. On by default; turn it off for plain labels. */
  dot?: boolean
}

/**
 * Rules:
 * - Badge color follows status meaning: the same status has the same color in every product.
 * - In forced colors (Windows contrast themes) a badge has an edge and no tone colour, so its words alone tell the status.
 * - Accessibility: Static text with no role of its own, so the status is read from its words, never from colour alone; the dot is hidden from assistive tech.
 */
export function Badge({ className, variant, dot = true, children, ...props }: BadgeProps) {
  return (
    <span data-slot="badge" className={cn(badgeVariants({ variant }), className)} {...props}>
      {dot && <span data-slot="badge-dot" aria-hidden="true" className="size-1.5 rounded-full bg-current opacity-80" />}
      {children}
    </span>
  )
}

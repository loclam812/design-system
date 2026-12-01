import type { ComponentProps, ReactNode } from 'react'
import { cn } from '../../lib/cn.js'

export interface EmptyStateProps extends Omit<ComponentProps<'div'>, 'title'> {
  icon?: ReactNode
  title: ReactNode
  description?: ReactNode
  action?: ReactNode
}

/**
 * Rules:
 * - Say what is empty and why, then offer the one action that fills it.
 * - First use: a primary action. No results: offer to clear the search or filters. No permission: say who can grant it, with no button.
 * - One icon, no illustration on data screens.
 */
export function EmptyState({ className, icon, title, description, action, ...props }: EmptyStateProps) {
  return (
    <div
      data-slot="empty-state"
      className={cn('grid content-center justify-items-center gap-2 rounded-lg border border-dashed border-border px-4 py-7 text-center in-data-[slot=card]:border-0', className)}
      {...props}
    >
      {icon && (
        <span data-slot="empty-state-icon" className="grid size-10 place-items-center rounded-full bg-surface-2 text-fg-muted [&_svg]:size-5">
          {icon}
        </span>
      )}
      <h3 className="text-body font-semibold">{title}</h3>
      {description && <p className="max-w-[36ch] text-small text-fg-muted">{description}</p>}
      {action && <div className="mt-1">{action}</div>}
    </div>
  )
}

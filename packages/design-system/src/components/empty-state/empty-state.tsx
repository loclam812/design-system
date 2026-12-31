import type { ComponentProps, ReactNode } from 'react'
import { cn } from '../../lib/cn.js'

export interface EmptyStateProps extends Omit<ComponentProps<'div'>, 'title'> {
  icon?: ReactNode
  title: ReactNode
  description?: ReactNode
  action?: ReactNode
  /** The heading level under the page's own headings; 3 by default. */
  headingLevel?: 2 | 3 | 4
}

/**
 * Rules:
 * - Say what is empty and why, then offer the one action that fills it.
 * - First use: a primary action. No results: offer to clear the search or filters, and move focus to the search, because the button goes away. No permission: say who can grant it, with no button.
 * - One icon, no illustration on data screens.
 * - Accessibility: Static content with no role or live region: the title is an `h3` by default (`headingLevel` 2 to 4), so match it to the heading above; the icon is hidden from assistive tech; the action is the caller's button or link and the only Tab stop.
 */
export function EmptyState({ className, icon, title, description, action, headingLevel = 3, ...props }: EmptyStateProps) {
  const Heading = `h${headingLevel}` as const
  return (
    <div
      data-slot="empty-state"
      className={cn('grid content-center justify-items-center gap-2 rounded-lg border border-dashed border-border px-4 py-7 text-center in-data-[slot=card]:border-0', className)}
      {...props}
    >
      {icon && (
        <span data-slot="empty-state-icon" aria-hidden="true" className="grid size-10 place-items-center rounded-full bg-surface-2 text-fg-muted [&_svg]:size-5">
          {icon}
        </span>
      )}
      <Heading className="text-body font-semibold">{title}</Heading>
      {description && <p className="max-w-[36ch] text-small text-fg-muted">{description}</p>}
      {action && <div className="mt-1">{action}</div>}
    </div>
  )
}

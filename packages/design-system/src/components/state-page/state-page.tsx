import type { ComponentProps, ReactNode } from 'react'
import { cn } from '../../lib/cn.js'

export interface StatePageProps extends Omit<ComponentProps<'div'>, 'title'> {
  /** A status or reference code such as "404", or a support reference for a server error. */
  code?: ReactNode
  /** An icon, used instead of a code. */
  icon?: ReactNode
  title: ReactNode
  description?: ReactNode
  actions?: ReactNode
  /** The heading level of the title. Default 1. */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6
}

/**
 * Rules:
 * - Say what happened, whether data is safe, and one way forward.
 * - Server errors show a reference code, so support can find the request.
 * - Error pages keep the AppShell around them, so navigation still works.
 * - One h1 per page: use `headingLevel={2}` when the state sits inside a region that already has the page h1.
 * - Accessibility: The title is the page heading, an `h1` or the level in `headingLevel`, followed by the code, description and actions in reading order; the icon is hidden from assistive tech; no live region; the heading has `tabIndex={-1}` and takes no focus by itself, so the page can focus it to announce a client-side route change.
 */
export function StatePage({ code, icon, title, description, actions, headingLevel = 1, className, ...props }: StatePageProps) {
  const Heading = `h${headingLevel}` as const
  return (
    <div data-slot="state-page" className={cn('grid min-h-[300px] content-center justify-items-center gap-2.5 px-5 py-8 text-center', className)} {...props}>
      {icon && (
        <span data-slot="state-page-icon" aria-hidden="true" className="grid size-12 place-items-center rounded-full bg-surface-2 text-fg-muted [&_svg]:size-6">
          {icon}
        </span>
      )}
      {code && <p data-slot="state-page-code" className="font-mono text-caption text-fg-muted">{code}</p>}
      <Heading tabIndex={-1} className="font-display text-h2 outline-none">{title}</Heading>
      {description && <p className="max-w-[34ch] text-body text-fg-muted">{description}</p>}
      {actions && <div className="mt-1.5 flex flex-wrap justify-center gap-2">{actions}</div>}
    </div>
  )
}

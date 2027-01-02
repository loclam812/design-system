import { MoreHorizontal } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'
import { cn } from '../../lib/cn.js'
import { useLabels } from '../../lib/language.js'
import { Button } from '../button/button.js'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '../dropdown-menu/dropdown-menu.js'

export interface PageProps extends ComponentProps<'div'> {
  /** No padding, for a page whose own wrapper already has it. */
  flush?: boolean
}

/**
 * Breakpoints follow the nearest `@container` ancestor (the AppShell main area, or a frame in stories).
 *
 * Rules:
 * - Padding 24px, 16px below 640px; 24px between the header and the content, on every page. In an app without AppShell, where a wrapper already pads the page, set `flush` so the content lines up with the rest; ListLayout, DetailLayout, SettingsLayout and DashboardLayout take it too.
 * - Accessibility: A plain `div` with no role; the `main` landmark comes from AppShell.
 */
export function Page({ flush = false, className, ...props }: PageProps) {
  return <div data-slot="page" className={cn('grid min-w-0 grid-cols-1 content-start gap-6', !flush && 'p-6 @max-[640px]:p-4', className)} {...props} />
}

export function PageHeaderMeta({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="page-header-meta" className={cn('mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-small text-fg-muted', className)} {...props} />
}

export interface SecondaryAction {
  label: string
  onSelect: () => void
}

export interface PageHeaderLabels {
  moreActions?: string
}

export interface PageHeaderProps extends Omit<ComponentProps<'div'>, 'title'> {
  title: ReactNode
  description?: ReactNode
  /** A PageHeaderMeta line under the title, for the IDs and status people look up. */
  meta?: ReactNode
  /** A Breadcrumb, only on pages below the top level. */
  breadcrumb?: ReactNode
  /** An Avatar or icon before the title, on object pages. */
  leading?: ReactNode
  /** The one primary action. */
  actions?: ReactNode
  /** Shown as outline buttons left of the primary action, and folded into a ⋯ menu below 640px. */
  secondaryActions?: SecondaryAction[]
  /** The heading level of the title. Default 1. */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6
  labels?: PageHeaderLabels
}

/**
 * Rules:
 * - Title is the list name or the object name. The description or meta line sits under it.
 * - One primary action, on the right. Secondary actions sit to its left and fold into ⋯ below 640px.
 * - Below 480px the actions take a full row and the primary action stretches to the right edge, so the edges line up.
 * - Breadcrumb only on pages below the top level.
 * - One h1 per page: use `headingLevel={2}` when the header sits inside a region that already has the page h1.
 * - 24px from the header to the content, on every page.
 * - Words come in `labels` (moreActions).
 * - Accessibility: The title is the page heading, an `h1` or the level in `headingLevel`, with `tabIndex={-1}` so the page can focus it after a route change; the `breadcrumb` comes before it in reading order; secondary actions are outline buttons, and below 640px a button named by `labels.moreActions` (icon hidden) opens a menu of them with the menu's arrow keys, Escape and focus return; the primary action is the caller's.
 */
export function PageHeader({ title, description, meta, breadcrumb, leading, actions, secondaryActions = [], headingLevel = 1, labels, className, ...props }: PageHeaderProps) {
  labels = useLabels('PageHeader', labels)
  const Heading = `h${headingLevel}` as const
  return (
    <div data-slot="page-header" className={cn('grid gap-2', className)} {...props}>
      {breadcrumb}
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
        <div className="flex min-w-0 items-center gap-3">
          {leading}
          <div className="min-w-0">
            <Heading tabIndex={-1} className="font-display text-h1 outline-none">{title}</Heading>
            {description && <p className="text-body text-fg-muted">{description}</p>}
            {meta}
          </div>
        </div>
        {(actions || secondaryActions.length > 0) && (
          <div data-slot="page-header-actions" className="flex flex-wrap gap-2 @max-[480px]:w-full @max-[480px]:[&>:last-child]:flex-1">
            {secondaryActions.map((action) => (
              <Button key={action.label} variant="outline" onClick={action.onSelect} className="@max-[640px]:hidden">
                {action.label}
              </Button>
            ))}
            {secondaryActions.length > 0 && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" iconOnly aria-label={labels?.moreActions ?? 'More actions'} className="hidden @max-[640px]:inline-flex">
                    <MoreHorizontal aria-hidden />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {secondaryActions.map((action) => (
                    <DropdownMenuItem key={action.label} onSelect={action.onSelect}>
                      {action.label}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
            {actions}
          </div>
        )}
      </div>
    </div>
  )
}

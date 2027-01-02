import { Slot } from 'radix-ui'
import type { ComponentProps } from 'react'
import { cn } from '../../lib/cn.js'
import { focusRing } from '../../lib/focus.js'
import { useLabels } from '../../lib/language.js'

export interface BreadcrumbLabels {
  breadcrumb?: string
}

export interface BreadcrumbProps extends ComponentProps<'nav'> {
  labels?: BreadcrumbLabels
}

/**
 * Rules:
 * - Shows where the page sits in the hierarchy. The last item is the current page and is not a link.
 * - Hidden on top-level pages.
 * - `className` styles the inner list; other props go to the nav.
 * - Words come in `labels` (breadcrumb).
 * - Accessibility: a `nav` landmark named "Breadcrumb" (`labels.breadcrumb`) around an ordered list; the last item is `aria-current="page"` and not a link; each link is a Tab stop followed with Enter; the `/` separators are CSS content, not DOM text.
 */
export function Breadcrumb({ className, children, labels, ...props }: BreadcrumbProps) {
  labels = useLabels('Breadcrumb', labels)
  return (
    <nav data-slot="breadcrumb" aria-label={labels?.breadcrumb ?? 'Breadcrumb'} {...props}>
      <ol className={cn('flex list-none flex-wrap items-center gap-1.5 p-0 text-body', className)}>{children}</ol>
    </nav>
  )
}

export function BreadcrumbItem({ className, ...props }: ComponentProps<'li'>) {
  return (
    <li
      data-slot="breadcrumb-item"
      className={cn(
        "inline-flex items-center gap-1.5 not-first:before:text-border-strong not-first:before:content-['/'_/_'']",
        className,
      )}
      {...props}
    />
  )
}

export function BreadcrumbLink({ asChild = false, className, ...props }: ComponentProps<'a'> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : 'a'
  return (
    <Comp
      data-slot="breadcrumb-link"
      className={cn(
        'relative rounded-sm text-fg-muted hover:text-fg hover:underline',
        "before:absolute before:inset-x-0 before:top-1/2 before:h-6 before:-translate-y-1/2 before:content-['']",
        focusRing,
        className,
      )}
      {...props}
    />
  )
}

export function BreadcrumbPage({ className, ...props }: ComponentProps<'span'>) {
  return <span data-slot="breadcrumb-page" aria-current="page" className={cn('font-medium text-fg', className)} {...props} />
}

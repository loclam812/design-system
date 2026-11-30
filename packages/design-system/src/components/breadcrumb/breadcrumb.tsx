import { Slot } from 'radix-ui'
import type { ComponentProps } from 'react'
import { cn } from '../../lib/cn.js'

/**
 * Rules:
 * - Shows where the page sits in the hierarchy. The last item is the current page and is not a link.
 * - Hidden on top-level pages.
 * - `className` styles the inner list; other props go to the nav.
 */
export function Breadcrumb({ className, children, ...props }: ComponentProps<'nav'>) {
  return (
    <nav data-slot="breadcrumb" aria-label="Breadcrumb" {...props}>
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
        'rounded-sm text-fg-muted hover:text-fg hover:underline focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring',
        className,
      )}
      {...props}
    />
  )
}

export function BreadcrumbPage({ className, ...props }: ComponentProps<'span'>) {
  return <span data-slot="breadcrumb-page" aria-current="page" className={cn('font-medium text-fg', className)} {...props} />
}

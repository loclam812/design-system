import { ArrowUpRight } from 'lucide-react'
import { Slot } from 'radix-ui'
import type { ComponentProps } from 'react'
import { cn } from '../../lib/cn.js'
import { focusRing } from '../../lib/focus.js'
import { useLabels } from '../../lib/language.js'

export interface LinkProps extends ComponentProps<'a'> {
  /** Inside a sentence: underlined at rest, with a visited colour. Standalone links underline on hover only. */
  inline?: boolean
  /** Renders the router's link (react-router `Link`, Next `Link`) as the anchor. */
  asChild?: boolean
  labels?: { /** Read after a link that opens a new tab. Defaults to "(opens in a new tab)". */ newTab?: string }
}

/**
 * Navigates to a page, a record or another site.
 *
 * Rules:
 * - Use Link to go somewhere. An action shown as text (Forgot password? that opens a form, Clear) is a Button with `variant="link"`.
 * - Inside a sentence, set `inline`: it stays underlined and shows a visited colour. A standalone link on its own line ("Open the orders") underlines on hover.
 * - `target="_blank"` adds an ↗ icon, a note for screen readers and `rel="noopener noreferrer"`. Open a new tab only for another site.
 * - A link is never disabled: when the destination is not available, show plain text instead.
 * - For client-side routing, pass the router's link as the child with `asChild`.
 * - Accessibility: A native `a` named by its text; a link with `target="_blank"` (not with `asChild`) adds a hidden "(opens in a new tab)" note (from `labels`) and hides the ↗ icon from assistive tech.
 */
export function Link({ inline = false, asChild = false, labels, className, target, rel, children, ...props }: LinkProps) {
  labels = useLabels('Link', labels)
  const newTab = target === '_blank' && !asChild
  const classes = cn(
    'rounded-sm text-primary underline-offset-4 transition-colors hover:text-primary-hover active:text-primary-press',
    'has-[>svg]:inline-flex has-[>svg]:items-center has-[>svg]:gap-1 [&>svg]:size-4 [&>svg]:shrink-0',
    inline ? 'underline visited:text-primary-press' : 'hover:underline',
    focusRing,
    className,
  )
  if (asChild) {
    const anchor: ComponentProps<'a'> = { target, rel, ...props }
    return <Slot.Root data-slot="link" className={classes} {...anchor}>{children}</Slot.Root>
  }
  return (
    <a data-slot="link" className={classes} target={target} rel={newTab ? (rel ?? 'noopener noreferrer') : rel} {...props}>
      {children}
      {newTab && (
        <>
          <ArrowUpRight aria-hidden="true" />
          <span className="sr-only">{` ${labels?.newTab ?? '(opens in a new tab)'}`}</span>
        </>
      )}
    </a>
  )
}

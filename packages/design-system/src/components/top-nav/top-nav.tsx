import { Slot } from 'radix-ui'
import { use, useEffect, useImperativeHandle, useRef, type ComponentProps } from 'react'
import { cn } from '../../lib/cn.js'
import { focusRingInset } from '../../lib/focus.js'
import { useLabels } from '../../lib/language.js'
import { NavCount, ShellContext } from '../app-shell/app-shell.js'
import { Skeleton } from '../skeleton/skeleton.js'

const hiddenBelow = {
  640: '@max-[640px]:hidden',
  768: '@max-[768px]:hidden',
  1024: '@max-[1024px]:hidden',
  1280: '@max-[1280px]:hidden',
}

export interface TopNavLabels {
  main?: string
  loading?: string
}

export interface TopNavProps extends ComponentProps<'nav'> {
  /** The destinations are not known yet, for example while the person's rights load. */
  loading?: boolean
  labels?: TopNavLabels
}

/**
 * The main destinations as a row in AppBar `nav`, for a product without a sidebar.
 *
 * Rules:
 * - For 3 to 6 main sections of one or two words, one level only, text without icons, no submenus. With more, or with a sidebar, use SideNav; views inside a page are Tabs.
 * - Put it in AppBar `nav` of an AppShell with `sidebar={false}`. Below the shell's `topNavFrom` it gives way to the menu button and the drawer.
 * - Labels never truncate or wrap. A row that is still too wide (enlarged text) scrolls sideways, with the current destination in view.
 * - A section with nothing in it stays and explains itself in the page; one a person has no right to open is left out. No disabled destination.
 * - Destinations are normally known at once; `loading` only when they depend on rights loaded later.
 * - Words come in `labels` (main, loading).
 * - Accessibility: A `nav` named "Main" (`labels.main`) of links, each a Tab stop in order; arrow keys do nothing. The current one has `aria-current="page"`. While loading it is a `status` saying "Loading" (`labels.loading`), with no empty `nav`.
 */
export function TopNav({ loading = false, labels, className, ref, ...props }: TopNavProps) {
  labels = useLabels('TopNav', labels)
  const shell = use(ShellContext)
  const own = useRef<HTMLElement>(null)
  useImperativeHandle(ref, () => own.current!, [loading])
  const layout = cn('flex min-w-0 flex-1 items-center gap-1 self-stretch', shell && !shell.sidebar && hiddenBelow[shell.from], className)

  useEffect(() => {
    const nav = own.current
    if (!nav) return
    // By hand: scrollIntoView would also scroll the page around the bar.
    const show = () => {
      const current = nav.querySelector('[aria-current=page]')
      if (!current) return
      const own = nav.getBoundingClientRect()
      const item = current.getBoundingClientRect()
      const by = item.left < own.left ? item.left - own.left : item.right > own.right ? item.right - own.right : 0
      if (by) nav.scrollLeft += by
    }
    show()
    const changes = new MutationObserver(show)
    changes.observe(nav, { subtree: true, childList: true, characterData: true, attributeFilter: ['aria-current'] })
    const sizes = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(show)
    sizes?.observe(nav)
    return () => {
      changes.disconnect()
      sizes?.disconnect()
    }
  }, [loading])

  if (loading) {
    const { children: _destinations, ...rest } = props
    return (
      <div {...rest} data-slot="top-nav" className={layout}>
        <span role="status" className="sr-only">{labels?.loading ?? 'Loading'}</span>
        {['w-20', 'w-16', 'w-20'].map((width, index) => <Skeleton key={index} className={cn('shrink-0', width)} />)}
      </div>
    )
  }
  return <nav ref={own} data-slot="top-nav" aria-label={labels?.main ?? 'Main'} className={cn(layout, 'overflow-x-auto overflow-y-hidden overscroll-contain [scrollbar-width:none]')} {...props} />
}

export interface TopNavItemProps extends ComponentProps<'a'> {
  /** Render the single child element (for example a router link) with destination styles. */
  asChild?: boolean
  /** The current page. Sets `aria-current="page"`. */
  active?: boolean
  /** Work waiting in this section. Nothing shows for 0 or while it is unknown. */
  count?: number
  labels?: { count?: (count: number) => string }
}

/**
 * Rules:
 * - One per main section, a word or two, the same destinations as the drawer's SideNavItems. The item of the current section is `active`; a page outside the sections marks none.
 * - Pass `asChild` with the router's link so navigation stays client-side.
 * - The current one has the sidebar's soft fill and a 2px `primary` line on the bar's lower edge; hover and press do not change it.
 * - `count` only for work that waits in the section, never for news (that is the bell's): a neutral number up to 9, then "9+". The product writes the unit in `labels.count` ("4 open"), which is read in the link's name.
 * - In forced colors (Windows contrast themes) the current destination has no fill; its line is Highlight.
 * - In forced colors (Windows contrast themes) the focus outline is drawn inside the item, so nothing clips or covers it.
 * - Accessibility: A link with `aria-current="page"` when current, shown by a line as well as a fill so it does not rest on hue; the count's number is hidden and its exact value and unit end the link's name ("Orders, 4 open").
 */
export function TopNavItem({ asChild = false, active = false, count, labels, className, children, ...props }: TopNavItemProps) {
  const Comp = asChild ? Slot.Root : 'a'
  return (
    <Comp
      data-slot="top-nav-item"
      aria-current={active ? 'page' : undefined}
      className={cn(
        'relative flex h-control shrink-0 items-center gap-2 whitespace-nowrap rounded-sm px-2.5 text-body font-medium text-fg-muted no-underline transition-colors',
        'not-aria-[current=page]:hover:bg-surface-2 not-aria-[current=page]:hover:text-fg not-aria-[current=page]:active:bg-surface-3',
        focusRingInset,
        'aria-[current=page]:bg-primary-soft aria-[current=page]:text-primary-soft-fg',
        // Down to the lower edge of the 56px bar, inside its 1px border.
        "aria-[current=page]:after:absolute aria-[current=page]:after:inset-x-0 aria-[current=page]:after:bottom-[calc((var(--spacing-control)+1px-3.5rem)/2)] aria-[current=page]:after:h-0.5 aria-[current=page]:after:bg-primary aria-[current=page]:after:content-['']",
        className,
      )}
      {...props}
    >
      <Slot.Slottable>{children}</Slot.Slottable>
      <NavCount count={count} label={labels?.count} />
    </Comp>
  )
}

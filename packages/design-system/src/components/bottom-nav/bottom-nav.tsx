import { Ellipsis } from 'lucide-react'
import { Slot } from 'radix-ui'
import { use, useEffect, useImperativeHandle, useRef, type ComponentProps, type ReactNode, type Ref } from 'react'
import { cn } from '../../lib/cn.js'
import { focusRingInset } from '../../lib/focus.js'
import { useEmbedded } from '../../lib/main-landmark.js'
import { useLabels } from '../../lib/language.js'
import { barShows, NavCount, ShellContext } from '../app-shell/app-shell.js'
import { SheetTrigger } from '../sheet/sheet.js'
import { Skeleton } from '../skeleton/skeleton.js'

export interface BottomNavLabels {
  main?: string
  loading?: string
}

export interface BottomNavProps extends ComponentProps<'nav'> {
  /** The destinations are not known yet, for example while the person's rights load. */
  loading?: boolean
  labels?: BottomNavLabels
}

/**
 * The main destinations as a bar at the bottom of a phone, in AppShell `bottomNav`.
 *
 * Rules:
 * - For 3 or more main destinations on a phone, with or without a sidebar. With 1 or 2 leave `bottomNav` out: the menu button and the drawer stay. With no destinations, or a list that failed to load, leave it out too.
 * - Up to 5 destinations are all BottomNavItems; from 6, four BottomNavItems and a BottomNavMore. Never more cells, and the bar never scrolls sideways.
 * - Navigation only: no action such as "New" in the bar.
 * - Labels are one word chosen for the bar; one that still does not fit breaks onto a second line, never truncates. Set the page's `lang`, so it breaks at a hyphen; a capitalised English word may not, so put a soft hyphen in it (`Appoint&shy;ments` in JSX text).
 * - It shows while the shell is narrower than 640px and at least 400px high, on every page, form pages too: a form's ActionBar sits on top of it. It does not hide while people scroll.
 * - The on-screen keyboard covers the bar; do not set `interactive-widget=resizes-content` on the page.
 * - With `viewport-fit=cover`, the bar pads the bottom safe area and AppShell the other three.
 * - With 3 to 5 destinations no drawer is left on a phone, so what SideNavFooter holds must also be in a user menu.
 * - `loading` only when the destinations depend on rights loaded later.
 * - Words come in `labels` (main, loading).
 * - Accessibility: A `nav` named "Main" (`labels.main`) of links after `main` in the reading order, as it looks; each is a Tab stop and arrow keys do nothing. The current one has `aria-current="page"`. While loading it is a `status` saying "Loading" (`labels.loading`), with no empty `nav`.
 */
export function BottomNav({ loading = false, labels, className, ref, ...props }: BottomNavProps) {
  labels = useLabels('BottomNav', labels)
  const shell = use(ShellContext)
  const embedded = useEmbedded()
  const own = useRef<HTMLElement>(null)
  useImperativeHandle(ref, () => own.current!, [loading])
  const layout = cn('flex shrink-0 items-stretch border-t border-border bg-surface pb-[env(safe-area-inset-bottom)]', shell && cn('hidden', barShows.flex), className)

  // Toaster is at the app's root, so the bar hands it its height on the document. A preview's bar is not at the window's bottom.
  useEffect(() => {
    const bar = own.current
    if (!bar || embedded || typeof ResizeObserver === 'undefined') return
    const root = document.documentElement.style
    const observer = new ResizeObserver(() => root.setProperty('--bottom-nav-height', `${bar.offsetHeight}px`))
    observer.observe(bar)
    return () => {
      observer.disconnect()
      root.removeProperty('--bottom-nav-height')
    }
  }, [loading, embedded])

  if (loading) {
    const { children: _destinations, ...rest } = props
    return (
      <div {...rest} ref={own as Ref<HTMLDivElement>} data-slot="bottom-nav" className={layout}>
        <span role="status" className="sr-only">{labels?.loading ?? 'Loading'}</span>
        {[0, 1, 2, 3].map((cell) => (
          <div key={cell} className="flex min-h-[55px] flex-1 flex-col items-center justify-center gap-1.5">
            <Skeleton className="h-5 w-6" />
            <Skeleton className="h-3 w-10" />
          </div>
        ))}
      </div>
    )
  }
  return <nav ref={own} data-slot="bottom-nav" aria-label={labels?.main ?? 'Main'} className={layout} {...props} />
}

const item = cn(
  'relative flex min-h-[55px] min-w-0 flex-1 basis-0 flex-col items-center justify-start gap-0.5 px-0.5 py-1.5 text-center text-caption text-fg-muted no-underline transition-colors wrap-anywhere hyphens-auto',
  'not-aria-[current=page]:not-data-current:hover:bg-surface-2 not-aria-[current=page]:not-data-current:hover:text-fg not-aria-[current=page]:not-data-current:active:bg-surface-3',
  focusRingInset,
  'aria-[current=page]:text-primary-soft-fg data-current:text-primary-soft-fg',
  "aria-[current=page]:after:absolute aria-[current=page]:after:inset-x-0 aria-[current=page]:after:top-0 aria-[current=page]:after:h-0.5 aria-[current=page]:after:bg-primary aria-[current=page]:after:content-['']",
  "data-current:after:absolute data-current:after:inset-x-0 data-current:after:top-0 data-current:after:h-0.5 data-current:after:bg-primary data-current:after:content-['']",
)
// The count sits on the icon's end corner; its words still end the link's name.
const corner = 'absolute start-[calc(50%+0.25rem)] top-1 h-4 min-w-4 justify-center px-1 text-micro font-semibold leading-none'

function Pill({ children }: { children: ReactNode }) {
  return (
    <span data-slot="bottom-nav-pill" aria-hidden="true" className="grid h-6 w-12 max-w-full shrink-0 place-items-center rounded-full in-aria-[current=page]:bg-primary-soft in-data-current:bg-primary-soft [&_svg]:size-5">
      {children}
    </span>
  )
}

export interface BottomNavItemProps extends ComponentProps<'a'> {
  /** An icon, drawn at 20px above the label. */
  icon: ReactNode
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
 * - One per main destination, the same destinations as the drawer's SideNavItems, with an outlined icon and a short label. The item of the current section is `active`; a page outside the sections marks none.
 * - Pass `asChild` with the router's link so navigation stays client-side. A tap on the current one is the same link again; the product may scroll `main` to the top.
 * - The current one has a soft pill behind its icon and a 2px `primary` line on the bar's upper edge; hover and press do not change it. The icon stays outlined.
 * - `count` only for work that waits in the section, never for news (that is the bell's): a neutral number up to 9, then "9+", on the icon's corner. The product writes the unit in `labels.count` ("4 open"), which is read in the link's name.
 * - In forced colors (Windows contrast themes) the current destination has no pill; its line is Highlight.
 * - In forced colors (Windows contrast themes) the focus outline is drawn inside the item, so nothing clips or covers it.
 * - Accessibility: A link with `aria-current="page"` when current, shown by a line as well as a pill so it does not rest on hue; the icon is hidden from assistive tech, and the count's number is hidden and its exact value and unit end the link's name ("Orders, 4 open").
 */
export function BottomNavItem({ icon, asChild = false, active = false, count, labels, className, children, ...props }: BottomNavItemProps) {
  const Comp = asChild ? Slot.Root : 'a'
  return (
    <Comp data-slot="bottom-nav-item" aria-current={active ? 'page' : undefined} className={cn(item, className)} {...props}>
      <Pill>{icon}</Pill>
      <Slot.Slottable>{children}</Slot.Slottable>
      <NavCount count={count} label={labels?.count} className={corner} />
    </Comp>
  )
}

export interface BottomNavMoreProps extends Omit<ComponentProps<'button'>, 'children'> {
  /** The label of the current destination, when it is one of those More hides. */
  current?: string
  /** The sum of the counts of the destinations More hides. */
  count?: number
  labels?: { more?: string; current?: (name: string) => string; count?: (count: number) => string }
}

/**
 * The fifth cell from six destinations on: opens the AppShell drawer, which lists every destination.
 *
 * Rules:
 * - From 6 destinations, after four BottomNavItems; the product chooses the four.
 * - When the current destination is one it hides, pass its label as `current`: More takes the mark and says so in its name ("More, current: Team").
 * - `count` is the sum of the counts it hides, a number up to 9, then "9+", named "7 waiting" (`labels.count`).
 * - Words come in `labels` (more, current, count).
 * - Accessibility: A button named "More" (`labels.more`) with `aria-expanded`, plus the hidden current destination and count; it opens the modal drawer, and focus returns to it when the drawer closes.
 */
export function BottomNavMore({ current, count, labels, className, ...props }: BottomNavMoreProps) {
  labels = useLabels('BottomNavMore', labels)
  const shell = use(ShellContext)
  const button = (
    <button type="button" data-slot="bottom-nav-item" data-bottom-nav-more data-current={current ? '' : undefined} className={cn(item, 'cursor-pointer', className)} {...props}>
      <Pill><Ellipsis /></Pill>
      {labels?.more ?? 'More'}
      {current && <span className="sr-only">, {(labels?.current ?? ((name: string) => `current: ${name}`))(current)}</span>}
      <NavCount count={count} label={labels?.count} className={corner} />
    </button>
  )
  return shell ? <SheetTrigger asChild>{button}</SheetTrigger> : button
}

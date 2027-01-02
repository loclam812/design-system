import { Menu } from 'lucide-react'
import { Slot } from 'radix-ui'
import { createContext, use, useEffect, useId, useImperativeHandle, useRef, useState, type ComponentProps, type FocusEvent, type MouseEvent, type ReactNode } from 'react'
import { cn } from '../../lib/cn.js'
import { useDirection } from '../../lib/direction.js'
import { focusRing } from '../../lib/focus.js'
import { MainLandmark, useEmbedded } from '../../lib/main-landmark.js'
import { useLabels, useWords } from '../../lib/language.js'
import { Badge } from '../badge/badge.js'
import { Button } from '../button/button.js'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '../sheet/sheet.js'

export type TopNavFrom = 768 | 1024 | 1280

/** What the shell tells its AppBar and TopNav. Not exported from the package. */
export const ShellContext = createContext<{ sidebar: boolean; hasMenu: boolean; bar: boolean; from: 640 | TopNavFrom } | null>(null)

/** When the BottomNav shows: the menu button leaves for the same condition. */
export const barShows = {
  flex: '[@container_(width<640px)_and_(height>=400px)]:flex',
  hidden: '[@container_(width<640px)_and_(height>=400px)]:hidden',
}

type Piece = 'bar' | 'wide' | 'menu'

const menuBelow = {
  640: '@max-[640px]:inline-flex',
  768: '@max-[768px]:inline-flex',
  1024: '@max-[1024px]:inline-flex',
  1280: '@max-[1280px]:inline-flex',
}

/** The count on a destination: a number up to 9, then "9+", with the exact number and its unit in the link's name. */
export function NavCount({ count, label, className }: { count?: number; label?: (count: number) => string; className?: string }) {
  const words = useWords('NavCount')
  if (!count) return null
  return (
    <>
      <Badge dot={false} aria-hidden="true" className={cn('tabular-nums', className)}>
        {count > 9 ? <bdi dir="ltr">9+</bdi> : count}
      </Badge>
      <span className="sr-only">, {(label ?? words?.count ?? ((n: number) => `${n} waiting`))(count)}</span>
    </>
  )
}

export interface AppShellLabels {
  skipToContent?: string
  navigation?: string
  close?: string
}

export interface AppShellProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** A SideNav. Shown as the 220px sidebar, and as the drawer below 640px; with `sidebar={false}` only as the drawer. `null` means no destinations: no sidebar and no menu button. */
  nav: ReactNode
  /** An AppBar. */
  appBar: ReactNode
  /** `false` for a product with a TopNav in its AppBar in place of the sidebar. */
  sidebar?: boolean
  /** Without a sidebar, the width of the shell from which the TopNav row shows; below it the menu button and drawer. */
  topNavFrom?: TopNavFrom
  /** A BottomNav, shown under the page while the shell is narrower than 640px and at least 400px high. */
  bottomNav?: ReactNode
  labels?: AppShellLabels
  children: ReactNode
}

/**
 * Responsive by container width (`@container`), not by viewport, so it also works inside a frame.
 *
 * Rules:
 * - Sidebar 220px for the main sections, one level only. Second-level navigation is Tabs inside the page.
 * - A product with 3 to 6 main sections of one or two words may do without the sidebar: pass `sidebar={false}`, put a TopNav and the brand in AppBar, and keep `nav` as the SideNav of the drawer, the same destinations with icons. With more than 6, keep the sidebar.
 * - Without a sidebar, the whole row or the menu button and drawer, never a More menu: `topNavFrom` is 1024 (the default), 768 for up to 3 short labels (or 1 or 2 destinations), or 1280 for long labels or search beside 6. Check it once in the longest language, with its counts.
 * - One set of main destinations is on screen at a time, whichever piece shows it, and it is always named "Main".
 * - No destinations, or a list that failed to load: pass `nav={null}` and leave out AppBar `nav`, so there is no menu button, no empty sidebar and no empty `nav`; when it failed, an Alert with Retry inside the page. While the list loads, `<TopNav loading />` in the bar and Skeleton rows with a "Loading" status in `nav`.
 * - While a page opens, the old destination stays marked and the page stays; after 150ms show a progress line with a "Loading page" status and set `aria-busy` on the content. When the page arrives, mark it and move focus to its heading; when it fails, a StatePage in the shell with the destination asked for marked. A page outside the destinations marks none.
 * - When the drawer is open and the shell becomes wide enough for the sidebar or the row, it closes. Focus that would be lost goes to the current destination in the piece that now shows, else the first one; without a sidebar, when only the menu button shows, to it.
 * - App bar 56px with global search and the user menu: the `search` slot holds a CommandPaletteTrigger that opens the CommandPalette (also on ⌘K / Ctrl+K).
 * - The shell fills the screen (`h-dvh`) and never grows with its content: the sidebar and the page scroll on their own, and the app bar stays put. Inside a frame or preview, pass `h-full` (or another fixed height) in `className`.
 * - The page scrolls inside `main`, not the window, so scroll restoration and `scrollTo` target the `[data-slot=app-shell-main]` element. A FormLayout page scrolls its own `[data-slot=form-layout-body]` instead.
 * - Page padding 24px, 16px below 640px. Below 640px (below `topNavFrom` without a sidebar) the navigation is a drawer behind the menu button.
 * - Tables use the full width; forms and reading content cap at about 720px.
 * - Error pages keep the AppShell around them, so navigation still works.
 * - For phones, `bottomNav` takes a BottomNav, with or without a sidebar: a row under `main` that replaces the menu button while the shell is narrower than 640px and at least 400px high. Lower than that (zoom, a phone held sideways) the menu button and drawer are back, on every page. Optional; without it the menu button stays on phones.
 * - With `bottomNav` the shell needs a height of its own (the default `h-dvh`, or a fixed one), because it also queries its height.
 * - With `viewport-fit=cover` the shell pads the top and side safe areas and the BottomNav the bottom one.
 * - Words come in `labels` (skipToContent, navigation: the drawer's title, close: its X).
 * - Accessibility: The first Tab stop is a link, hidden until it has focus and named by `labels.skipToContent`, that moves focus past the navigation to the page (left out inside EmbeddedScreen), so a product adds none of its own. The sidebar is an `aside` around a SideNav (`nav` named by `labels.main`), the app bar is the `header` (banner) and the page is `main` (to show AppShell inside a page that has its own `main`, wrap it in EmbeddedScreen); the current SideNavItem has `aria-current="page"`; below 640px the menu button (named by `labels.openNavigation`, `aria-expanded`) opens the sidebar as a modal drawer named by `labels.navigation` that traps focus, closes with Escape, its close button or a chosen link, and returns focus to the menu button (when the shell changes size instead, focus that would be lost goes to the current item of the BottomNav (or its More), sidebar or TopNav, else the first, or to the menu button when only that shows); without a sidebar the menu button shows below `topNavFrom`; the menu icon is hidden from assistive tech.
 */
export function AppShell({ nav, appBar, sidebar = true, topNavFrom = 1024, bottomNav, labels, children, className, onFocus, onBlur, ref, ...props }: AppShellProps) {
  labels = useLabels('AppShell', labels)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const direction = useDirection()
  const embedded = useEmbedded()
  const mainId = useId()
  const from = sidebar ? 640 : topNavFrom
  const hasMenu = nav != null && nav !== false
  const shellRef = useRef<HTMLDivElement>(null)
  useImperativeHandle(ref, () => shellRef.current!, [])
  const open = useRef(drawerOpen)
  open.current = drawerOpen
  const bar = bottomNav != null && bottomNav !== false
  // Which navigation shows, which of them holds focus (a hidden one keeps it until the observer has run), and whether a change of size closed the drawer.
  const shows = useRef<Piece | undefined>(undefined)
  const focused = useRef<Piece | null>(null)
  const resized = useRef(false)

  // The page may hold a preview with a shell of its own, whose parts come first in the document.
  const own = (selector: string) =>
    [...(shellRef.current?.querySelectorAll<HTMLElement>(selector) ?? [])].find((element) => element.closest('[data-slot=app-shell]') === shellRef.current)

  function focusOn(piece: Piece) {
    if (piece === 'menu') return own('[data-app-bar-menu]')?.focus()
    const scope = own(piece === 'bar' ? '[data-slot=bottom-nav]' : sidebar ? '[data-slot=app-shell-sidebar]' : '[data-slot=app-bar] [data-slot=top-nav]')
    scope?.querySelector<HTMLElement>('[aria-current=page], [data-current]')?.focus()
    if (!scope?.contains(document.activeElement)) scope?.querySelector<HTMLElement>('a, button')?.focus()
    // A piece that is still loading has nothing to take focus.
    if (!scope?.contains(document.activeElement)) focusMain()
  }

  function focusMain() {
    const main = document.getElementById(mainId)
    if (!main) return
    // Focusable only for the jump, so a click on the page does not focus it.
    main.tabIndex = -1
    main.addEventListener('blur', () => main.removeAttribute('tabindex'), { once: true })
    main.focus()
  }

  useEffect(() => {
    const shell = shellRef.current
    if (!shell || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry!.contentRect
      const was = shows.current
      const now: Piece = bar && width < 640 && !(height < 400) ? 'bar' : width >= from ? 'wide' : 'menu'
      shows.current = now
      if (was === undefined || was === now) return
      if (open.current) {
        resized.current = true
        setDrawerOpen(false)
      } else if (focused.current && focused.current !== now) focusOn(now)
    })
    observer.observe(shell)
    return () => observer.disconnect()
  }, [from, bar])

  function trackFocus(event: FocusEvent<HTMLDivElement>) {
    onFocus?.(event)
    const target = event.target as HTMLElement
    // A shell nested in a preview holds its own focus.
    focused.current = target.closest('[data-slot=app-shell]') !== shellRef.current
      ? null
      : target.closest('[data-slot=bottom-nav]')
        ? 'bar'
        : target.closest('[data-slot=app-shell-sidebar], [data-slot=app-bar] [data-slot=top-nav]')
          ? 'wide'
          : target.matches('[data-app-bar-menu]') ? 'menu' : null
  }

  function trackBlur(event: FocusEvent<HTMLDivElement>) {
    onBlur?.(event)
    // Chrome may blur a part the new size hid before the observer reports it: that part still counts as focused.
    if ((event.target as HTMLElement).checkVisibility?.() !== false) focused.current = null
  }

  function skipToContent(event: MouseEvent<HTMLAnchorElement>) {
    // No hash in the URL: a hash router would read it as a route.
    event.preventDefault()
    focusMain()
  }

  function closeOnNavigate(event: MouseEvent<HTMLElement>) {
    if ((event.target as HTMLElement).closest('a')) setDrawerOpen(false)
  }

  return (
    <ShellContext value={{ sidebar, hasMenu, bar, from }}>
      <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
      <div ref={shellRef} data-slot="app-shell" className={cn(bar ? '[container-type:size]' : '@container', 'relative h-dvh overflow-hidden bg-bg text-fg [padding:env(safe-area-inset-top)_env(safe-area-inset-right)_0_env(safe-area-inset-left)]', className)} onFocus={trackFocus} onBlur={trackBlur} {...props}>
        {!embedded && (
          <a
            href={`#${mainId}`}
            data-slot="app-shell-skip"
            onClick={skipToContent}
            className={cn('sr-only rounded-md border-border bg-surface text-body font-medium text-fg no-underline shadow-lg focus:not-sr-only focus:absolute focus:start-3 focus:top-3 focus:z-50 focus:border focus:px-3 focus:py-2 focus:[margin:env(safe-area-inset-top)_env(safe-area-inset-right)_0_env(safe-area-inset-left)]', focusRing)}
          >
            {labels?.skipToContent ?? 'Skip to content'}
          </a>
        )}
        <div className={cn('grid h-full', sidebar && hasMenu ? 'grid-cols-[220px_minmax(0,1fr)] @max-[640px]:grid-cols-1' : 'grid-cols-1')}>
          {sidebar && hasMenu && <aside data-slot="app-shell-sidebar" className="flex min-h-0 flex-col overflow-y-auto overscroll-contain border-e border-border bg-surface @max-[640px]:hidden">
            {nav}
          </aside>}
          <div className="flex min-h-0 min-w-0 flex-col">
            {appBar}
            <MainLandmark id={mainId} data-slot="app-shell-main" className="@container min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain focus:outline-hidden">
              {children}
            </MainLandmark>
            {bottomNav}
          </div>
        </div>
        <SheetContent side={direction === 'rtl' ? 'right' : 'left'} className={cn('w-[min(280px,85vw)] min-[480px]:w-[min(280px,85vw)]', direction === 'rtl' ? '[padding:env(safe-area-inset-top)_env(safe-area-inset-right)_env(safe-area-inset-bottom)_0]' : '[padding:env(safe-area-inset-top)_0_env(safe-area-inset-bottom)_env(safe-area-inset-left)]')} aria-describedby={undefined} onClick={closeOnNavigate} onCloseAutoFocus={(event) => {
          // Two triggers share the drawer, and Radix would return to whichever mounted last, shown or not.
          event.preventDefault()
          if (resized.current) {
            resized.current = false
            focusOn(shows.current!)
          } else own(shows.current === 'bar' ? '[data-bottom-nav-more]' : '[data-app-bar-menu]')?.focus()
        }}>
          <SheetHeader labels={{ close: labels?.close }}><SheetTitle>{labels?.navigation ?? 'Navigation'}</SheetTitle></SheetHeader>
          {nav}
        </SheetContent>
      </div>
      </Sheet>
    </ShellContext>
  )
}

export interface SideNavLabels {
  main?: string
}

export interface SideNavProps extends ComponentProps<'nav'> {
  labels?: SideNavLabels
}

/**
 * Rules:
 * - Words come in `labels` (main).
 */
export function SideNav({ labels, className, ...props }: SideNavProps) {
  labels = useLabels('SideNav', labels)
  return <nav data-slot="side-nav" aria-label={labels?.main ?? 'Main'} className={cn('flex flex-1 flex-col gap-0.5 p-3', className)} {...props} />
}

export interface SideNavItemProps extends ComponentProps<'a'> {
  /** Render the single child element (for example a router link) with nav item styles. */
  asChild?: boolean
  /** The current page. Sets `aria-current="page"`. */
  active?: boolean
  /** Work waiting in this section. Nothing shows for 0 or while it is unknown. */
  count?: number
  labels?: { count?: (count: number) => string }
}

/**
 * Rules:
 * - One item per main section, with an icon. The item of the current section is `active`.
 * - Pass `asChild` with the router's link so navigation stays client-side.
 * - `count` only for work that waits in the section, never for news (that is the bell's): a neutral number up to 9, then "9+". The product writes the unit in `labels.count` ("4 open"), which is read in the link's name.
 * - In forced colors (Windows contrast themes) the current item shows a Highlight bar at its start.
 * - In forced colors (Windows contrast themes) the focus outline is drawn inside the item, so nothing clips or covers it.
 */
export function SideNavItem({ asChild = false, active = false, count, labels, className, children, ...props }: SideNavItemProps) {
  const Comp = asChild ? Slot.Root : 'a'
  return (
    <Comp
      data-slot="side-nav-item"
      aria-current={active ? 'page' : undefined}
      className={cn(
        'flex h-control items-center gap-2.5 rounded-sm px-2.5 text-body font-medium text-fg-muted no-underline [&_svg]:size-4 [&_svg]:shrink-0',
        'transition-colors hover:bg-surface-2 hover:text-fg active:bg-surface-3',
        focusRing,
        'aria-[current=page]:bg-primary-soft aria-[current=page]:text-primary-soft-fg',
        className,
      )}
      {...props}
    >
      <Slot.Slottable>{children}</Slot.Slottable>
      <NavCount count={count} label={labels?.count} className="ms-auto" />
    </Comp>
  )
}

export function SideNavLabel({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="side-nav-label" className={cn('px-2.5 pb-1 pt-3 text-caption uppercase tracking-wider text-fg-muted', className)} {...props} />
}

export function SideNavFooter({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="side-nav-footer" className={cn('mt-auto flex items-center gap-2 border-t border-border pt-3 text-small text-fg-muted', className)} {...props} />
}

export interface AppBarLabels {
  openNavigation?: string
}

export interface AppBarProps extends Omit<ComponentProps<'header'>, 'children'> {
  /** The product's mark and name, a link to its first destination or home page. */
  brand?: ReactNode
  /** A TopNav, in an AppShell without a sidebar. */
  nav?: ReactNode
  /** Global search, for example an InputGroup. */
  search?: ReactNode
  /** Right-aligned actions such as help and the user menu. */
  actions?: ReactNode
  labels?: AppBarLabels
}

/**
 * Rules:
 * - 56px high. Slots: menu button (automatic), brand, TopNav (`nav`), search, right actions.
 * - The menu button opens the AppShell drawer and only appears below 640px; without a sidebar, below the shell's `topNavFrom`. While the shell's BottomNav shows, it is gone.
 * - `brand` is a link about 140px wide that opens the first destination, or a home page of its own on which nothing is marked. Below 640px show only its mark (about 28px) and keep its name for assistive tech.
 * - Beside a TopNav, search is an icon button that opens the CommandPalette, not a field. Controls after the destinations are those that hold everywhere: a scope switch, a language switch, the bell and the user.
 * - At 320px the scope, the bell and the user menu stay, the scope truncates, and "Language" moves into the user menu, where it opens a Dialog with a RadioGroup.
 * - Words come in `labels` (openNavigation).
 */
export function AppBar({ brand, nav, search, actions, labels, className, ...props }: AppBarProps) {
  labels = useLabels('AppBar', labels)
  const shell = use(ShellContext)
  return (
    <header
      data-slot="app-bar"
      className={cn('flex h-14 shrink-0 items-center gap-3 border-b border-border bg-surface px-6 @max-[640px]:px-4', className)}
      {...props}
    >
      {shell?.hasMenu && (
        <SheetTrigger asChild>
          <Button data-app-bar-menu variant="ghost" size="sm" iconOnly aria-label={labels?.openNavigation ?? 'Open navigation'} className={cn('hidden', menuBelow[shell.from], shell.bar && barShows.hidden)}>
            <Menu aria-hidden />
          </Button>
        </SheetTrigger>
      )}
      {brand && <div data-slot="app-bar-brand" className="flex shrink-0 items-center">{brand}</div>}
      {nav}
      {search && <div className={nav ? 'shrink-0' : 'min-w-0 max-w-[320px] flex-1'}>{search}</div>}
      {actions && <div className={cn('ms-auto flex items-center gap-2', shell && !shell.sidebar && 'min-w-0')}>{actions}</div>}
    </header>
  )
}

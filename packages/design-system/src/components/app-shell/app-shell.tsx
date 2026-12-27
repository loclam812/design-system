import { Menu } from 'lucide-react'
import { Slot } from 'radix-ui'
import { createContext, use, useId, useState, type ComponentProps, type MouseEvent, type ReactNode } from 'react'
import { cn } from '../../lib/cn.js'
import { useDirection } from '../../lib/direction.js'
import { focusRing } from '../../lib/focus.js'
import { MainLandmark, useEmbedded } from '../../lib/main-landmark.js'
import { Button } from '../button/button.js'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '../sheet/sheet.js'

const ShellContext = createContext(false)

export interface AppShellLabels {
  skipToContent?: string
  navigation?: string
  close?: string
}

export interface AppShellProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** A SideNav. Shown as the 220px sidebar, and as the drawer below 640px. */
  nav: ReactNode
  /** An AppBar. */
  appBar: ReactNode
  labels?: AppShellLabels
  children: ReactNode
}

/**
 * Responsive by container width (`@container`), not by viewport, so it also works inside a frame.
 *
 * Rules:
 * - Sidebar 220px for the main sections, one level only. Second-level navigation is Tabs inside the page.
 * - App bar 56px with global search and the user menu: the `search` slot holds a CommandPaletteTrigger that opens the CommandPalette (also on ⌘K / Ctrl+K).
 * - The shell fills the screen (`h-dvh`) and never grows with its content: the sidebar and the page scroll on their own, and the app bar stays put. Inside a frame or preview, pass `h-full` (or another fixed height) in `className`.
 * - The page scrolls inside `main`, not the window, so scroll restoration and `scrollTo` target the `[data-slot=app-shell-main]` element. A FormLayout page scrolls its own `[data-slot=form-layout-body]` instead.
 * - Page padding 24px, 16px below 640px. Below 640px the sidebar becomes a drawer behind the menu button.
 * - Tables use the full width; forms and reading content cap at about 720px.
 * - Error pages keep the AppShell around them, so navigation still works.
 * - Words come in `labels` (skipToContent, navigation: the drawer's title, close: its X).
 * - Accessibility: The first Tab stop is a link, hidden until it has focus and named by `labels.skipToContent`, that moves focus past the navigation to the page (left out inside EmbeddedScreen), so a product adds none of its own. The sidebar is an `aside` around a SideNav (`nav` named by `labels.main`), the app bar is the `header` (banner) and the page is `main` (to show AppShell inside a page that has its own `main`, wrap it in EmbeddedScreen); the current SideNavItem has `aria-current="page"`; below 640px the menu button (named by `labels.openNavigation`, `aria-expanded`) opens the sidebar as a modal drawer named by `labels.navigation` that traps focus, closes with Escape, its close button or a chosen link, and returns focus to the menu button; the menu icon is hidden from assistive tech.
 */
export function AppShell({ nav, appBar, labels, children, className, ...props }: AppShellProps) {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const direction = useDirection()
  const embedded = useEmbedded()
  const mainId = useId()

  function skipToContent(event: MouseEvent<HTMLAnchorElement>) {
    const main = document.getElementById(mainId)
    if (!main) return
    // No hash in the URL: a hash router would read it as a route. Focusable only for the jump, so a click on the page does not focus it.
    event.preventDefault()
    main.tabIndex = -1
    main.addEventListener('blur', () => main.removeAttribute('tabindex'), { once: true })
    main.focus()
  }

  function closeOnNavigate(event: MouseEvent<HTMLElement>) {
    if ((event.target as HTMLElement).closest('a')) setDrawerOpen(false)
  }

  return (
    <ShellContext value>
      <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
      <div data-slot="app-shell" className={cn('@container relative h-dvh overflow-hidden bg-bg text-fg', className)} {...props}>
        {!embedded && (
          <a
            href={`#${mainId}`}
            data-slot="app-shell-skip"
            onClick={skipToContent}
            className={cn('sr-only rounded-md border-border bg-surface text-body font-medium text-fg no-underline shadow-lg focus:not-sr-only focus:absolute focus:start-3 focus:top-3 focus:z-50 focus:border focus:px-3 focus:py-2', focusRing)}
          >
            {labels?.skipToContent ?? 'Skip to content'}
          </a>
        )}
        <div className="grid h-full grid-cols-[220px_minmax(0,1fr)] @max-[640px]:grid-cols-1">
          <aside data-slot="app-shell-sidebar" className="flex min-h-0 flex-col overflow-y-auto overscroll-contain border-e border-border bg-surface @max-[640px]:hidden">
            {nav}
          </aside>
          <div className="flex min-h-0 min-w-0 flex-col">
            {appBar}
            <MainLandmark id={mainId} data-slot="app-shell-main" className="@container min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain outline-hidden">
              {children}
            </MainLandmark>
          </div>
        </div>
        <SheetContent side={direction === 'rtl' ? 'right' : 'left'} className="w-[min(280px,85vw)] min-[480px]:w-[min(280px,85vw)]" aria-describedby={undefined} onClick={closeOnNavigate}>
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
  return <nav data-slot="side-nav" aria-label={labels?.main ?? 'Main'} className={cn('flex flex-1 flex-col gap-0.5 p-3', className)} {...props} />
}

export interface SideNavItemProps extends ComponentProps<'a'> {
  /** Render the single child element (for example a router link) with nav item styles. */
  asChild?: boolean
  /** The current page. Sets `aria-current="page"`. */
  active?: boolean
}

/**
 * Rules:
 * - One item per main section, with an icon. The item of the current section is `active`.
 * - Pass `asChild` with the router's link so navigation stays client-side.
 * - In forced colors (Windows contrast themes) the current item shows a Highlight bar at its start.
 * - In forced colors (Windows contrast themes) the focus outline is drawn inside the item, so nothing clips or covers it.
 */
export function SideNavItem({ asChild = false, active = false, className, ...props }: SideNavItemProps) {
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
    />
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
  /** Global search, for example an InputGroup. */
  search?: ReactNode
  /** Right-aligned actions such as help and the user menu. */
  actions?: ReactNode
  labels?: AppBarLabels
}

/**
 * Rules:
 * - 56px high. Slots: menu button (automatic below 640px), search, right actions.
 * - The menu button opens the AppShell drawer and only appears below 640px.
 * - Words come in `labels` (openNavigation).
 */
export function AppBar({ search, actions, labels, className, ...props }: AppBarProps) {
  const inShell = use(ShellContext)
  return (
    <header
      data-slot="app-bar"
      className={cn('flex h-14 shrink-0 items-center gap-3 border-b border-border bg-surface px-6 @max-[640px]:px-4', className)}
      {...props}
    >
      {inShell && (
        <SheetTrigger asChild>
          <Button variant="ghost" size="sm" iconOnly aria-label={labels?.openNavigation ?? 'Open navigation'} className="hidden @max-[640px]:inline-flex">
            <Menu aria-hidden />
          </Button>
        </SheetTrigger>
      )}
      {search && <div className="min-w-0 max-w-[320px] flex-1">{search}</div>}
      {actions && <div className="ms-auto flex items-center gap-2">{actions}</div>}
    </header>
  )
}

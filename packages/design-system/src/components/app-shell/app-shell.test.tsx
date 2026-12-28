import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { DirectionProvider } from '../../lib/direction.js'
import { EmbeddedScreen } from '../../lib/main-landmark.js'
import { AppBar, AppShell, SideNav, SideNavFooter, SideNavItem, SideNavLabel } from './app-shell.js'

function renderShell({ rtl = false } = {}) {
  const shell = (
    <AppShell
      nav={
        <SideNav>
          <SideNavLabel>Clinic</SideNavLabel>
          <SideNavItem href="#today" active>Today</SideNavItem>
          <SideNavItem href="#patients">Patients</SideNavItem>
          <SideNavFooter>Dr. Hahn</SideNavFooter>
        </SideNav>
      }
      appBar={<AppBar search={<input aria-label="Search" />} actions={<button>Help</button>} />}
    >
      <p>Page content</p>
    </AppShell>
  )
  return render(
    rtl ? (
      <DirectionProvider dir="rtl">
        <div dir="rtl">{shell}</div>
      </DirectionProvider>
    ) : (
      shell
    ),
  )
}

describe('AppShell', () => {
  it('renders the sidebar, app bar slots and content', () => {
    renderShell()
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Search' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Help' })).toBeInTheDocument()
    expect(screen.getByRole('main')).toHaveTextContent('Page content')
  })

  it('exposes the app bar as the banner landmark and the page as main', () => {
    renderShell()
    expect(within(screen.getByRole('banner')).getByRole('textbox', { name: 'Search' })).toBeInTheDocument()
    expect(screen.getByRole('main')).toBeInTheDocument()
  })

  it('marks only the active nav item with aria-current="page"', () => {
    renderShell()
    expect(screen.getByRole('link', { name: 'Today' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Patients' })).not.toHaveAttribute('aria-current')
  })

  it('opens the nav drawer from the menu button and closes it with Escape', async () => {
    const user = userEvent.setup()
    renderShell()
    await user.click(screen.getByRole('button', { name: 'Open navigation' }))
    const drawer = await screen.findByRole('dialog')
    expect(within(drawer).getByRole('link', { name: 'Today' })).toHaveAttribute('aria-current', 'page')
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('returns focus to the menu button after the drawer closes', async () => {
    const user = userEvent.setup()
    renderShell()
    const menu = screen.getByRole('button', { name: 'Open navigation' })
    await user.click(menu)
    expect(menu).toHaveAttribute('aria-expanded', 'true')
    await user.keyboard('{Escape}')
    expect(menu).toHaveFocus()
  })

  it('offers a close button in the drawer', async () => {
    const user = userEvent.setup()
    renderShell()
    await user.click(screen.getByRole('button', { name: 'Open navigation' }))
    await user.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Close' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('closes the drawer after a nav link is chosen', async () => {
    const user = userEvent.setup()
    renderShell()
    await user.click(screen.getByRole('button', { name: 'Open navigation' }))
    const drawer = await screen.findByRole('dialog')
    await user.click(within(drawer).getByRole('link', { name: 'Patients' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('lets a nav item render a router link with asChild', () => {
    render(
      <SideNav>
        <SideNavItem asChild active>
          <a href="/today" data-router>Today</a>
        </SideNavItem>
      </SideNav>,
    )
    const link = screen.getByRole('link', { name: 'Today' })
    expect(link).toHaveAttribute('data-router')
    expect(link).toHaveAttribute('aria-current', 'page')
  })

  it('keeps a fixed height and scrolls the sidebar and the page on their own', () => {
    const { container } = renderShell()
    const shell = container.querySelector('[data-slot=app-shell]')!
    expect(shell).toHaveClass('h-dvh', 'overflow-hidden')
    expect(container.querySelector('[data-slot=app-shell-sidebar]')).toHaveClass('overflow-y-auto', 'min-h-0', 'overscroll-contain')
    expect(screen.getByRole('main')).toHaveClass('overflow-y-auto', 'min-h-0', 'overscroll-contain')
  })

  it('lets a frame replace the screen height', () => {
    const { container } = render(<AppShell className="h-full" nav={<SideNav />} appBar={<AppBar />}>content</AppShell>)
    const shell = container.querySelector('[data-slot=app-shell]')!
    expect(shell).toHaveClass('h-full')
    expect(shell).not.toHaveClass('h-dvh')
  })
})

describe('AppShell labels', () => {
  it('names the side nav, the menu button and the drawer from German labels', async () => {
    render(
      <AppShell
        labels={{ navigation: 'Navigationsmenü', close: 'Schließen' }}
        nav={<SideNav labels={{ main: 'Hauptnavigation' }}><SideNavItem href="#today">Heute</SideNavItem></SideNav>}
        appBar={<AppBar labels={{ openNavigation: 'Navigation öffnen' }} />}
      >
        <p>Inhalt</p>
      </AppShell>,
    )
    expect(screen.getByRole('navigation', { name: 'Hauptnavigation' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Navigation öffnen', hidden: true }))
    expect(await screen.findByRole('dialog', { name: 'Navigationsmenü' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Schließen' })).toBeInTheDocument()
  })

  it('opens the drawer from the right in right-to-left, where the sidebar sits', async () => {
    renderShell({ rtl: true })
    await userEvent.click(screen.getByRole('button', { name: 'Open navigation' }))
    expect(await screen.findByRole('dialog')).toHaveClass('right-0')
  })

  it('opens the drawer from the left in left-to-right', async () => {
    renderShell()
    await userEvent.click(screen.getByRole('button', { name: 'Open navigation' }))
    expect(await screen.findByRole('dialog')).toHaveClass('left-0')
  })
})

describe('AppShell skip link', () => {
  const shell = (labels?: { skipToContent: string }) => (
    <AppShell labels={labels} nav={<SideNav><SideNavItem href="/today">Today</SideNavItem></SideNav>} appBar={<AppBar />}>
      <button type="button">First control</button>
    </AppShell>
  )

  it('is the first Tab stop and moves focus to the page, past the navigation', async () => {
    const user = userEvent.setup()
    render(shell())
    await user.tab()
    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(screen.getByRole('main')).toHaveFocus()
    await user.tab()
    expect(screen.getByRole('button', { name: 'First control' })).toHaveFocus()
    expect(screen.getByRole('main')).not.toHaveAttribute('tabindex')
  })

  // Absolute, so the shell's safe-area padding does not move it; previews leave it out, so no browser case reaches it.
  it('keeps clear of the top and side safe areas', () => {
    renderShell()
    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveClass('focus:[margin:env(safe-area-inset-top)_env(safe-area-inset-right)_0_env(safe-area-inset-left)]')
  })

  it('takes its words from labels', () => {
    render(shell({ skipToContent: 'Zum Inhalt springen' }))
    expect(screen.getByRole('link', { name: 'Zum Inhalt springen' })).toHaveAttribute('href', `#${screen.getByRole('main').id}`)
  })

  it('is left out inside a page that has its own main', () => {
    render(<EmbeddedScreen>{shell()}</EmbeddedScreen>)
    expect(screen.queryByRole('link', { name: 'Skip to content' })).toBeNull()
  })
})

describe('AppShell that becomes wide', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('closes the drawer and moves focus to the current item of the sidebar', async () => {
    let resize: ((width: number) => void) | undefined
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(private callback: ResizeObserverCallback) {}
        observe(element: Element) {
          if ((element as HTMLElement).dataset.slot === 'app-shell') resize = (width) => this.callback([{ contentRect: { width } } as ResizeObserverEntry], this)
        }
        unobserve() {}
        disconnect() {}
      },
    )
    renderShell()
    act(() => resize?.(400))
    await userEvent.click(screen.getByRole('button', { name: 'Open navigation' }))
    await screen.findByRole('dialog')
    act(() => resize?.(640))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    await waitFor(() => expect(screen.getByRole('link', { name: 'Today' })).toHaveFocus())
  })
})

import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { EmbeddedScreen } from '../../lib/main-landmark.js'
import { AppBar, AppShell, SideNav, SideNavItem, type AppShellProps } from '../app-shell/app-shell.js'
import { TopNav, TopNavItem } from '../top-nav/top-nav.js'
import { BottomNav, BottomNavItem, BottomNavMore, type BottomNavProps } from './bottom-nav.js'

// jsdom lays nothing out: the test says how large the shell is, and how high the bar.
let sizes: ((width: number, height: number) => void)[] = []
let bars: (() => void)[] = []
const setSize = (width: number, height = 800) => act(() => sizes.forEach((notify) => notify(width, height)))

beforeEach(() => {
  sizes = []
  bars = []
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(private callback: ResizeObserverCallback) {}
      observe(element: Element) {
        const slot = (element as HTMLElement).dataset.slot
        if (slot === 'app-shell') sizes.push((width, height) => this.callback([{ contentRect: { width, height } } as ResizeObserverEntry], this))
        if (slot === 'bottom-nav') bars.push(() => this.callback([], this))
      }
      unobserve() {}
      disconnect() {}
    },
  )
})
afterEach(() => vi.unstubAllGlobals())

const names = ['Today', 'Orders', 'Stock', 'Team', 'Settings', 'Reports', 'Help']

function Shell({ current = 'Stock', count = 6, bar, ...props }: Partial<AppShellProps> & { current?: string; count?: number; bar?: BottomNavProps }) {
  const all = names.slice(0, count)
  const more = all.length > 5
  const shown = more ? all.slice(0, 4) : all
  return (
    <AppShell
      nav={<SideNav>{all.map((name) => <SideNavItem key={name} href={`#${name}`} active={name === current}>{name}</SideNavItem>)}</SideNav>}
      appBar={<AppBar actions={<button>Account</button>} />}
      bottomNav={
        <BottomNav {...bar}>
          {shown.map((name) => <BottomNavItem key={name} icon={<svg />} href={`#${name}`} active={name === current}>{name}</BottomNavItem>)}
          {more && <BottomNavMore current={all.slice(4).includes(current) ? current : undefined} />}
        </BottomNav>
      }
      {...props}
    >
      <a href="#last">Last in page</a>
    </AppShell>
  )
}

const bar = () => document.querySelector<HTMLElement>('[data-slot=bottom-nav]')!
const inBar = (name: string | RegExp, role = 'link') => within(bar()).getByRole(role, { name })
const inSidebar = (name: string) => within(document.querySelector<HTMLElement>('[data-slot=app-shell-sidebar]')!).getByRole('link', { name })
const menu = () => screen.getByRole('button', { name: 'Open navigation' })
const drawer = () => screen.getByRole('dialog', { name: 'Navigation' })

describe('BottomNav', () => {
  it('is a nav named Main after main, with the current destination marked and the icons unnamed', () => {
    render(<Shell />)
    expect(bar().tagName).toBe('NAV')
    expect(bar()).toHaveAccessibleName('Main')
    expect(screen.getByRole('main').compareDocumentPosition(bar()) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(inBar('Stock')).toHaveAttribute('aria-current', 'page')
    expect(inBar('Today')).not.toHaveAttribute('aria-current')
    expect(bar().querySelector('svg')!.closest('[aria-hidden=true]')).not.toBeNull()
  })

  it('marks nothing on a page outside the destinations', () => {
    render(<Shell current="" />)
    expect(bar().querySelector('[aria-current], [data-current]')).toBeNull()
  })

  it('goes by Tab from the last control of the page through each destination; arrows do nothing', async () => {
    const user = userEvent.setup()
    render(<Shell />)
    screen.getByRole('link', { name: 'Last in page' }).focus()
    for (const stop of [inBar('Today'), inBar('Orders'), inBar('Stock'), inBar('Team'), inBar('More', 'button')]) {
      await user.tab()
      expect(stop).toHaveFocus()
    }
    await user.keyboard('{ArrowLeft}')
    expect(inBar('More', 'button')).toHaveFocus()
  })

  it('takes the menu button’s place only while it shows: below 640px and from 400px of height', () => {
    render(<Shell />)
    expect(bar()).toHaveClass('hidden', '[@container_(width<640px)_and_(height>=400px)]:flex')
    expect(menu()).toHaveClass('[@container_(width<640px)_and_(height>=400px)]:hidden')
    expect(document.querySelector('[data-slot=app-shell]')).toHaveClass('[container-type:size]')
  })

  it('leaves a shell without a bar as it was', () => {
    render(<Shell bottomNav={undefined} />)
    expect(menu()).not.toHaveClass('[@container_(width<640px)_and_(height>=400px)]:hidden')
    expect(document.querySelector('[data-slot=app-shell]')).toHaveClass('@container')
    expect(document.querySelector('[data-slot=app-shell]')).not.toHaveClass('[container-type:size]')
  })

  it('has no bar and no menu button when there are no destinations, with a sidebar too', () => {
    render(<Shell nav={null} bottomNav={undefined} />)
    expect(screen.queryByRole('button', { name: 'Open navigation' })).not.toBeInTheDocument()
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
    expect(document.querySelector('[data-slot=app-shell-sidebar]')).toBeNull()
  })

  it('opens the drawer with every destination from More, closes it on a choice and focuses More', async () => {
    const user = userEvent.setup()
    render(<Shell count={7} />)
    setSize(390)
    const more = inBar('More', 'button')
    expect(more).toHaveAttribute('aria-expanded', 'false')
    for (const close of [() => user.keyboard('{Escape}'), () => user.click(within(drawer()).getByRole('button', { name: 'Close' })), () => user.click(within(drawer()).getByRole('link', { name: 'Help' }))]) {
      await user.click(more)
      expect(within(drawer()).getAllByRole('link')).toHaveLength(7)
      expect(drawer()).toContainElement(document.activeElement as HTMLElement)
      await close()
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
      await waitFor(() => expect(more).toHaveFocus())
    }
  })

  it('returns focus to the menu button in a low container, where the bar has given way', async () => {
    const user = userEvent.setup()
    render(<Shell />)
    setSize(320, 256)
    await user.click(menu())
    await user.keyboard('{Escape}')
    await waitFor(() => expect(menu()).toHaveFocus())
  })

  it('marks More and names the hidden current destination and the sum of the hidden counts', () => {
    render(
      <BottomNav>
        <BottomNavMore current="Team" count={12} />
      </BottomNav>,
    )
    const more = screen.getByRole('button', { name: 'More, current: Team, 12 waiting' })
    expect(more).toHaveAttribute('data-current')
    expect(more).toHaveTextContent('9+')
  })

  it('takes its words from labels, and names More plainly when it hides nothing to tell', () => {
    render(
      <BottomNav labels={{ main: 'Hauptnavigation' }}>
        <BottomNavItem icon={<svg />} href="#o" count={4} labels={{ count: (n) => `${n} offen` }}>Aufträge</BottomNavItem>
        <BottomNavMore count={0} labels={{ more: 'Mehr' }} />
      </BottomNav>,
    )
    expect(screen.getByRole('navigation', { name: 'Hauptnavigation' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Aufträge, 4 offen' })).toHaveTextContent('4')
    expect(screen.getByRole('button', { name: 'Mehr' })).not.toHaveAttribute('data-current')
  })

  it('renders a router link with asChild, keeping the icon and the count', () => {
    render(
      <BottomNavItem asChild active icon={<svg data-testid="icon" />} count={2}>
        <a href="/orders" data-router>Orders</a>
      </BottomNavItem>,
    )
    const link = screen.getByRole('link', { name: 'Orders, 2 waiting' })
    expect(link).toHaveAttribute('data-router')
    expect(link).toHaveAttribute('aria-current', 'page')
    expect(link).toContainElement(screen.getByTestId('icon'))
  })

  it('shows a status while the destinations load, then the bar', () => {
    const { rerender } = render(<BottomNav loading labels={{ loading: 'Lädt' }}><BottomNavItem icon={<svg />} href="#a">Orders</BottomNavItem></BottomNav>)
    expect(screen.getByRole('status')).toHaveTextContent('Lädt')
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
    rerender(<BottomNav><BottomNavItem icon={<svg />} href="#a">Orders</BottomNavItem></BottomNav>)
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument()
  })

  it('tells the page how high it is, so toasts rise above it; not from inside a preview', () => {
    const height = vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(56)
    const item = <BottomNavItem icon={<svg />} href="#a">Orders</BottomNavItem>
    const value = () => document.documentElement.style.getPropertyValue('--bottom-nav-height')
    const { unmount } = render(<BottomNav>{item}</BottomNav>)
    act(() => bars.forEach((notify) => notify()))
    expect(value()).toBe('56px')
    unmount()
    expect(value()).toBe('')
    bars = []
    render(<EmbeddedScreen><BottomNav>{item}</BottomNav></EmbeddedScreen>)
    act(() => bars.forEach((notify) => notify()))
    expect(value()).toBe('')
    height.mockRestore()
  })
})

describe('AppShell with a bottom bar, when its size changes', () => {
  it.each([
    ['wider than 640px', 900, 800],
    ['lower than 400px', 390, 300],
  ])('moves focus out of the bar when the shell gets %s', (_, width, height) => {
    render(<Shell />)
    setSize(390)
    act(() => inBar('Orders').focus())
    setSize(width, height)
    expect(width > 640 ? inSidebar('Stock') : menu()).toHaveFocus()
  })

  it.each([
    ['the sidebar', 900, 800, () => inSidebar('Orders')],
    ['the menu button', 390, 300, () => menu()],
  ])('moves focus from %s to the current destination in the bar', (_, width, height, from) => {
    render(<Shell />)
    setSize(width, height)
    act(() => from().focus())
    setSize(390)
    expect(inBar('Stock')).toHaveFocus()
  })

  it('moves focus to More when the current destination hides there, and to the first without one', () => {
    for (const [current, expected] of [['Help', () => inBar('More, current: Help', 'button')], ['', () => inBar('Today')]] as const) {
      const { unmount } = render(<Shell count={7} current={current} />)
      setSize(900)
      act(() => inSidebar('Orders').focus())
      setSize(390)
      expect(expected()).toHaveFocus()
      unmount()
      sizes = []
    }
  })

  it('hands focus between the bar, the row in the app bar and the menu button in a shell without a sidebar', () => {
    const row = <TopNav>{names.slice(0, 6).map((name) => <TopNavItem key={name} href={`#${name}`} active={name === 'Stock'}>{name}</TopNavItem>)}</TopNav>
    render(<Shell sidebar={false} appBar={<AppBar nav={row} />} />)
    setSize(390)
    act(() => inBar('Orders').focus())
    setSize(1100)
    expect(within(document.querySelector<HTMLElement>('[data-slot=app-bar] [data-slot=top-nav]')!).getByRole('link', { name: 'Stock' })).toHaveFocus()
    setSize(700)
    expect(menu()).toHaveFocus()
    setSize(390)
    expect(inBar('Stock')).toHaveFocus()
  })

  it('leaves focus in a shell nested in a preview when only the outer shell changes size', () => {
    render(
      <AppShell nav={<SideNav><SideNavItem href="#Outer">Outer</SideNavItem></SideNav>} appBar={<AppBar />}>
        <EmbeddedScreen><Shell /></EmbeddedScreen>
      </AppShell>,
    )
    const [inner, outer] = sizes
    act(() => inner!(390, 800))
    act(() => outer!(900, 800))
    act(() => inBar('Orders').focus())
    act(() => outer!(600, 800))
    expect(inBar('Orders')).toHaveFocus()
  })

  it('moves focus to its own bar, not to the bar of a shell nested in a preview', () => {
    render(
      <AppShell
        nav={<SideNav><SideNavItem href="#Outer">Outer</SideNavItem></SideNav>}
        appBar={<AppBar />}
        bottomNav={<BottomNav>{['Outer', 'Second', 'Third'].map((name) => <BottomNavItem key={name} icon={<svg />} href={`#${name}`}>{name}</BottomNavItem>)}</BottomNav>}
      >
        <EmbeddedScreen><Shell /></EmbeddedScreen>
      </AppShell>,
    )
    const [inner, outer] = sizes
    act(() => inner!(390, 800))
    act(() => outer!(900, 800))
    act(() => inSidebar('Outer').focus())
    act(() => outer!(390, 800))
    expect(within(document.querySelectorAll<HTMLElement>('[data-slot=bottom-nav]')[1]!).getByRole('link', { name: 'Outer' })).toHaveFocus()
  })

  it('moves focus from the sidebar to the menu button when only that shows', () => {
    render(<Shell />)
    setSize(900, 300)
    act(() => inSidebar('Orders').focus())
    setSize(390, 300)
    expect(menu()).toHaveFocus()
  })

  it.each([
    ['More’s drawer, to 640px and wider', 390, 800, 900, 800, () => inSidebar('Stock'), 'More'],
    ['More’s drawer, to a low container', 390, 800, 390, 300, () => menu(), 'More'],
    ['the menu button’s drawer, to the bar', 390, 300, 390, 800, () => inBar('Stock'), 'Open navigation'],
  ] as const)('closes %s and moves focus on', async (_, w1, h1, w2, h2, target, opener) => {
    render(<Shell count={7} />)
    setSize(w1, h1)
    await userEvent.click(screen.getByRole('button', { name: opener }))
    await screen.findByRole('dialog')
    setSize(w2, h2)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    await waitFor(() => expect(target()).toHaveFocus())
  })

  it('still knows where focus was when the browser blurs the hidden destination before the size is reported', () => {
    render(<Shell />)
    setSize(390)
    const link = inBar('Orders')
    act(() => link.focus())
    link.checkVisibility = () => false
    act(() => link.blur())
    setSize(390, 300)
    expect(menu()).toHaveFocus()
  })

  it('moves focus to the page when the bar that takes over is still loading', () => {
    render(<Shell bar={{ loading: true }} />)
    setSize(390, 300)
    act(() => menu().focus())
    setSize(390)
    expect(screen.getByRole('main')).toHaveFocus()
  })

  it('leaves focus alone when nothing that leaves holds it', () => {
    render(<Shell />)
    setSize(390)
    const account = screen.getByRole('button', { name: 'Account' })
    act(() => account.focus())
    setSize(900)
    expect(account).toHaveFocus()
  })
})

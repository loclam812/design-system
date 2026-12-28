import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef } from 'react'
import { AppBar, AppShell, SideNav, SideNavItem, type AppShellProps } from '../app-shell/app-shell.js'
import { TopNav, TopNavItem, type TopNavProps } from './top-nav.js'

// jsdom lays nothing out: the test says how wide the shell is.
let widths: ((width: number) => void)[] = []
const setWidth = (width: number) => act(() => widths.forEach((notify) => notify(width)))

beforeEach(() => {
  widths = []
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(private callback: ResizeObserverCallback) {}
      observe(element: Element) {
        if ((element as HTMLElement).dataset.slot === 'app-shell') widths.push((width) => this.callback([{ contentRect: { width } } as ResizeObserverEntry], this))
      }
      unobserve() {}
      disconnect() {}
    },
  )
})
afterEach(() => vi.unstubAllGlobals())

const items = (current: string) => ['Orders', 'Stock', 'Team'].map((name) => ({ name, active: name === current }))

function Shell({ current = 'Stock', nav, row, ...props }: Partial<AppShellProps> & { current?: string; row?: TopNavProps }) {
  return (
    <AppShell
      sidebar={false}
      nav={nav !== undefined ? nav : <SideNav>{items(current).map(({ name, active }) => <SideNavItem key={name} href={`#${name}`} active={active}>{name}</SideNavItem>)}</SideNav>}
      appBar={
        <AppBar
          brand={<a href="#Orders">Acme</a>}
          nav={nav === null ? undefined : <TopNav {...row}>{items(current).map(({ name, active }) => <TopNavItem key={name} href={`#${name}`} active={active}>{name}</TopNavItem>)}</TopNav>}
          actions={<button>Help</button>}
        />
      }
      {...props}
    >
      <p>Page</p>
    </AppShell>
  )
}

const menu = () => screen.getByRole('button', { name: 'Open navigation' })
const row = () => screen.getByRole('navigation', { name: 'Main' })

describe('TopNav', () => {
  it('is a nav named Main in the banner, with the current destination marked', () => {
    render(<Shell />)
    const nav = within(screen.getByRole('banner')).getByRole('navigation', { name: 'Main' })
    expect(within(nav).getByRole('link', { name: 'Stock' })).toHaveAttribute('aria-current', 'page')
    expect(within(nav).getByRole('link', { name: 'Orders' })).not.toHaveAttribute('aria-current')
  })

  it('marks nothing on a page outside the destinations', () => {
    render(<Shell current="" />)
    expect(within(row()).getAllByRole('link').filter((link) => link.hasAttribute('aria-current'))).toEqual([])
  })

  it('goes by Tab from the skip link to the brand, each destination and then the controls; arrows do nothing', async () => {
    const user = userEvent.setup()
    render(<Shell />)
    const order = [screen.getByRole('link', { name: 'Skip to content' }), menu(), screen.getByRole('link', { name: 'Acme' }), ...within(row()).getAllByRole('link'), screen.getByRole('button', { name: 'Help' })]
    for (const stop of order) {
      await user.tab()
      expect(stop).toHaveFocus()
    }
    const first = within(row()).getByRole('link', { name: 'Orders' })
    first.focus()
    await user.keyboard('{ArrowRight}')
    expect(first).toHaveFocus()
  })

  it('leaves no sidebar, and gives the drawer the same destinations', async () => {
    const { container } = render(<Shell />)
    expect(container.querySelector('[data-slot=app-shell-sidebar]')).toBeNull()
    await userEvent.click(menu())
    const drawer = await screen.findByRole('dialog', { name: 'Navigation' })
    expect(within(drawer).getByRole('link', { name: 'Stock' })).toHaveAttribute('aria-current', 'page')
    await userEvent.click(within(drawer).getByRole('link', { name: 'Team' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(menu()).toHaveFocus()
  })

  it.each([
    [undefined, '@max-[1024px]:hidden', '@max-[1024px]:inline-flex'],
    [768, '@max-[768px]:hidden', '@max-[768px]:inline-flex'],
    [1280, '@max-[1280px]:hidden', '@max-[1280px]:inline-flex'],
  ] as const)('gives way to the menu button below the limit %s', (topNavFrom, hidden, shown) => {
    render(<Shell topNavFrom={topNavFrom} />)
    expect(row()).toHaveClass(hidden)
    expect(menu()).toHaveClass('hidden', shown)
  })

  it('has no menu button and no empty nav without destinations', () => {
    render(<Shell nav={null} />)
    expect(screen.queryByRole('button', { name: 'Open navigation' })).not.toBeInTheDocument()
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
  })

  it('shows loading rows and a status, then the destinations', () => {
    const { rerender } = render(<TopNav loading labels={{ loading: 'Lädt' }} />)
    expect(screen.getByRole('status')).toHaveTextContent('Lädt')
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
    rerender(<TopNav labels={{ main: 'Hauptnavigation' }}><TopNavItem href="#a">Orders</TopNavItem></TopNav>)
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Hauptnavigation' })).toBeInTheDocument()
  })

  it('renders a router link with asChild, and keeps the count in its name', () => {
    render(
      <TopNav>
        <TopNavItem asChild active count={4} labels={{ count: (n) => `${n} open` }}>
          <a href="/orders" data-router>Orders</a>
        </TopNavItem>
      </TopNav>,
    )
    const link = screen.getByRole('link', { name: 'Orders, 4 open' })
    expect(link).toHaveAttribute('data-router')
    expect(link).toHaveAttribute('aria-current', 'page')
    expect(link).toHaveTextContent('4')
  })

  it.each([TopNavItem, SideNavItem])('shows a count up to 9, then 9+, with the exact number in the name; none for zero or unknown', (Item) => {
    const { rerender } = render(<Item href="#o" count={12}>Orders</Item>)
    expect(screen.getByRole('link', { name: 'Orders, 12 waiting' })).toHaveTextContent('9+')
    for (const count of [0, undefined]) {
      rerender(<Item href="#o" count={count}>Orders</Item>)
      expect(screen.getByRole('link', { name: 'Orders' })).toHaveTextContent(/^Orders$/)
    }
  })

  it('brings the current destination back into view when a label changes its text in place', async () => {
    let right = 80
    const rect = vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      return (this.tagName === 'NAV' ? { left: 0, right: 100 } : { left: 40, right }) as DOMRect
    })
    render(<TopNav><TopNavItem href="#a" active>Orders</TopNavItem></TopNav>)
    right = 130
    screen.getByRole('link').firstChild!.textContent = 'Bestellungen'
    await waitFor(() => expect(screen.getByRole('navigation').scrollLeft).toBe(30))
    rect.mockRestore()
  })

  it('keeps the product ref and its own behaviour', () => {
    const rect = vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      return (this.tagName === 'NAV' ? { left: 0, right: 100 } : { left: 140, right: 200 }) as DOMRect
    })
    const ref = createRef<HTMLElement>()
    render(<TopNav ref={ref}><TopNavItem href="#a" active>Orders</TopNavItem></TopNav>)
    expect(ref.current).toBe(screen.getByRole('navigation'))
    expect(screen.getByRole('navigation').scrollLeft).toBe(100)
    rect.mockRestore()
  })

  it('keeps the product attributes while loading, without the destinations', () => {
    render(<TopNav loading id="sections" data-testid="row"><TopNavItem href="#a">Orders</TopNavItem></TopNav>)
    expect(screen.getByTestId('row')).toHaveAttribute('id', 'sections')
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })

  it('gives a search button beside it only its own width', () => {
    render(<AppBar nav={<TopNav />} search={<button>Search</button>} />)
    const slot = screen.getByRole('button', { name: 'Search' }).parentElement
    expect(slot).toHaveClass('shrink-0')
    expect(slot).not.toHaveClass('flex-1')
  })

  it('scrolls only the row to keep the current destination in view', () => {
    const rect = vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      const [left, right] = this.tagName === 'NAV' ? [0, 100] : [140, 200]
      return { left, right } as DOMRect
    })
    render(<TopNav><TopNavItem href="#a" active>Orders</TopNavItem></TopNav>)
    expect(screen.getByRole('navigation').scrollLeft).toBe(100)
    rect.mockRestore()
  })
})

describe('AppShell with a top navigation, when its width changes', () => {
  it('moves focus from a destination to the menu button when the row gives way', () => {
    render(<Shell />)
    setWidth(1100)
    act(() => within(row()).getByRole('link', { name: 'Team' }).focus())
    setWidth(900)
    expect(menu()).toHaveFocus()
  })

  it('moves focus from the menu button to the current destination in the row', () => {
    render(<Shell />)
    setWidth(900)
    act(() => menu().focus())
    setWidth(1100)
    expect(within(row()).getByRole('link', { name: 'Stock' })).toHaveFocus()
  })

  it('closes the drawer and moves focus to the current destination, else the first', async () => {
    for (const [current, expected] of [['Stock', 'Stock'], ['', 'Orders']]) {
      const { unmount } = render(<Shell current={current} />)
      setWidth(900)
      await userEvent.click(menu())
      await screen.findByRole('dialog')
      setWidth(1100)
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
      await waitFor(() => expect(within(row()).getByRole('link', { name: expected })).toHaveFocus())
      unmount()
      widths = []
    }
  })

  it('closes the drawer for a shell that has a product ref too', async () => {
    const ref = createRef<HTMLDivElement>()
    render(<Shell ref={ref} />)
    expect(ref.current).toHaveAttribute('data-slot', 'app-shell')
    setWidth(900)
    await userEvent.click(menu())
    await screen.findByRole('dialog')
    setWidth(1100)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('leaves focus alone when nothing that leaves holds it', () => {
    render(<Shell />)
    setWidth(900)
    const help = screen.getByRole('button', { name: 'Help' })
    act(() => help.focus())
    setWidth(1100)
    expect(help).toHaveFocus()
  })
})

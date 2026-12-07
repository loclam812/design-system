import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { NotificationCenter, type NotificationItem } from './notification-center.js'

const now = new Date(2026, 11, 2, 16, 0)

const items: NotificationItem[] = [
  { id: 'n1', at: new Date(2026, 11, 1, 16, 20), href: '#export', title: 'Export "November orders" is ready' },
  { id: 'n2', at: new Date(2026, 11, 2, 14, 5), href: '#ord-1021', unread: true, title: <><strong>Jonas Keller</strong> replied on ORD-1021</> },
  { id: 'n3', at: new Date(2026, 11, 2, 9, 41), href: '#inv-2041', unread: true, title: 'Payment for INV-2041 failed' },
]

const unread = (count: number): NotificationItem[] =>
  Array.from({ length: count }, (_, index) => ({ id: `u${index}`, at: new Date(2026, 11, 2, 8, index), href: '#', unread: true, title: `Update ${index}` }))

const bell = () => screen.getByRole('button', { name: /^Notifications/ })

describe('NotificationCenter', () => {
  it('names the unread count on the bell and shows 9+ past nine', () => {
    const { rerender } = render(<NotificationCenter notifications={items} now={now} />)
    expect(bell()).toHaveAccessibleName('Notifications, 2 unread')
    expect(bell()).toHaveTextContent('2')
    rerender(<NotificationCenter notifications={unread(12)} now={now} />)
    expect(bell()).toHaveAccessibleName('Notifications, 12 unread')
    expect(bell()).toHaveTextContent('9+')
    rerender(<NotificationCenter notifications={items.map((item) => ({ ...item, unread: false }))} now={now} />)
    expect(bell()).toHaveAccessibleName('Notifications')
    expect(bell()).toHaveTextContent('')
  })

  it('opens a panel newest first under day headings, with focus on the first item', async () => {
    const user = userEvent.setup()
    render(<NotificationCenter notifications={items} now={now} locale="en-GB" onMarkAllRead={() => {}} />)
    await user.click(bell())
    const panel = screen.getByRole('dialog', { name: 'Notifications' })
    expect([...panel.querySelectorAll('[data-slot=notification-day]')].map((day) => day.textContent)).toEqual(['Today', 'Yesterday'])
    const links = within(panel).getAllByRole('link')
    expect(links.map((link) => link.querySelector('time')?.textContent)).toEqual(['14:05', '09:41', '16:20'])
    expect(links[0]).toHaveFocus()
    expect(links[0]).toHaveTextContent(/^Unread/)
    expect(links[2]).not.toHaveTextContent(/Unread/)
  })

  it('opens an item: reports it and closes the panel', async () => {
    const user = userEvent.setup()
    const onOpen = vi.fn((_item, event: { preventDefault: () => void }) => event.preventDefault())
    render(<NotificationCenter notifications={items} now={now} onOpen={onOpen} />)
    await user.click(bell())
    await user.click(screen.getByRole('link', { name: /Jonas Keller replied/ }))
    expect(onOpen).toHaveBeenCalledWith(items[1], expect.anything())
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('marks everything read and keeps focus in the panel', async () => {
    const user = userEvent.setup()
    const onMarkAllRead = vi.fn()
    const { rerender } = render(<NotificationCenter notifications={items} now={now} onMarkAllRead={onMarkAllRead} />)
    await user.click(bell())
    await user.click(screen.getByRole('button', { name: 'Mark all as read' }))
    expect(onMarkAllRead).toHaveBeenCalledOnce()
    rerender(<NotificationCenter notifications={items.map((item) => ({ ...item, unread: false }))} now={now} onMarkAllRead={onMarkAllRead} />)
    expect(screen.queryByRole('button', { name: 'Mark all as read' })).toBeNull()
    expect(screen.getByRole('heading', { name: 'Notifications' })).toHaveFocus()
  })

  it('closes with Esc and returns focus to the bell', async () => {
    const user = userEvent.setup()
    render(<NotificationCenter notifications={items} now={now} />)
    await user.click(bell())
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(bell()).toHaveFocus()
  })

  it('has built-in loading, error and empty states', async () => {
    const user = userEvent.setup()
    const onRetry = vi.fn()
    const { rerender } = render(<NotificationCenter notifications={[]} loading now={now} />)
    await user.click(bell())
    expect(screen.getByRole('status')).toHaveTextContent('Loading notifications')
    rerender(<NotificationCenter notifications={[]} error onRetry={onRetry} now={now} />)
    await user.click(screen.getByRole('button', { name: 'Retry' }))
    expect(onRetry).toHaveBeenCalledOnce()
    rerender(<NotificationCenter notifications={[]} now={now} />)
    expect(screen.getByText("You're all caught up")).toBeInTheDocument()
  })

  it('loads older notifications below, with its own busy state', async () => {
    const user = userEvent.setup()
    const onShowOlder = vi.fn()
    const { rerender } = render(<NotificationCenter notifications={items} now={now} onShowOlder={onShowOlder} />)
    await user.click(bell())
    await user.click(screen.getByRole('button', { name: 'Show older' }))
    expect(onShowOlder).toHaveBeenCalledOnce()
    rerender(<NotificationCenter notifications={items} now={now} onShowOlder={onShowOlder} showingOlder />)
    expect(screen.getByRole('button', { name: /Show older/ })).toHaveAttribute('aria-busy', 'true')
  })
})

describe('NotificationCenter focus and count', () => {
  it('moves focus to the first older notification when Show older leaves', async () => {
    const user = userEvent.setup()
    const older: NotificationItem = { id: 'old', at: new Date(2026, 10, 20, 9, 0), href: '#old', title: 'An older update' }
    function Paged() {
      const [shown, setShown] = useState(items)
      const done = shown.length > items.length
      return <NotificationCenter notifications={shown} now={now} onShowOlder={done ? undefined : () => setShown([...items, older])} />
    }
    render(<Paged />)
    await user.click(bell())
    await user.click(screen.getByRole('button', { name: 'Show older' }))
    expect(screen.queryByRole('button', { name: 'Show older' })).toBeNull()
    expect(screen.getByRole('link', { name: /An older update/ })).toHaveFocus()
  })

  it('does not pull focus to a live notification after Show older brought nothing', async () => {
    const user = userEvent.setup()
    const live: NotificationItem = { id: 'live', at: new Date(2026, 10, 28, 12, 0), href: '#live', title: 'A live update' }
    const onShowOlder = vi.fn()
    const { rerender } = render(<NotificationCenter notifications={items} now={now} onShowOlder={onShowOlder} />)
    await user.click(bell())
    await user.click(screen.getByRole('button', { name: 'Show older' }))
    rerender(<NotificationCenter notifications={items} now={now} onShowOlder={onShowOlder} showingOlder />)
    rerender(<NotificationCenter notifications={items} now={now} onShowOlder={onShowOlder} />)
    rerender(<NotificationCenter notifications={[live, ...items]} now={now} onShowOlder={onShowOlder} />)
    expect(screen.getByRole('link', { name: /A live update/ })).not.toHaveFocus()
  })

  it('names the exact total when the product passes unreadCount', () => {
    const { rerender } = render(<NotificationCenter notifications={unread(20)} unreadCount={35} now={now} />)
    expect(bell()).toHaveAccessibleName('Notifications, 35 unread')
    expect(bell()).toHaveTextContent('9+')
    rerender(<NotificationCenter notifications={items.map((item) => ({ ...item, unread: false }))} unreadCount={3} now={now} />)
    expect(bell()).toHaveAccessibleName('Notifications, 3 unread')
    rerender(<NotificationCenter notifications={unread(4)} now={now} />)
    expect(bell()).toHaveAccessibleName('Notifications, 4 unread')
  })
})

describe('NotificationCenter labels', () => {
  const german = {
    bell: (label: string, count: number) => `${label}, ${count} ungelesen`,
    unread: 'Ungelesen: ',
    markAllRead: 'Alle als gelesen markieren',
    loading: 'Benachrichtigungen werden geladen',
    error: 'Benachrichtigungen konnten nicht geladen werden.',
    retry: 'Erneut versuchen',
    emptyTitle: 'Alles erledigt',
    emptyDescription: 'Neue Erwähnungen erscheinen hier.',
    showOlder: 'Ältere anzeigen',
  }

  it('takes every word from labels', async () => {
    const user = userEvent.setup()
    const onRetry = vi.fn()
    const { rerender } = render(<NotificationCenter notifications={items} now={now} label="Mitteilungen" labels={german} onMarkAllRead={() => {}} onShowOlder={() => {}} />)
    await user.click(screen.getByRole('button', { name: 'Mitteilungen, 2 ungelesen' }))
    expect(screen.getAllByRole('link')[0]).toHaveTextContent(/^Ungelesen:/)
    expect(screen.getByRole('button', { name: 'Alle als gelesen markieren' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Ältere anzeigen' })).toBeInTheDocument()
    rerender(<NotificationCenter notifications={[]} loading labels={german} />)
    expect(screen.getByRole('status')).toHaveTextContent('Benachrichtigungen werden geladen')
    rerender(<NotificationCenter notifications={[]} error onRetry={onRetry} labels={german} />)
    expect(screen.getByRole('status')).toHaveTextContent('Benachrichtigungen konnten nicht geladen werden.')
    await user.click(screen.getByRole('button', { name: 'Erneut versuchen' }))
    expect(onRetry).toHaveBeenCalledOnce()
    rerender(<NotificationCenter notifications={[]} labels={german} />)
    expect(screen.getByText('Alles erledigt')).toBeInTheDocument()
    expect(screen.getByText('Neue Erwähnungen erscheinen hier.')).toBeInTheDocument()
  })
})

describe('NotificationCenter panel', () => {
  it('is a dialog labelled by its heading', async () => {
    render(<NotificationCenter notifications={items} now={now} />)
    await userEvent.click(bell())
    expect(screen.getByRole('dialog', { name: 'Notifications' })).toBeInTheDocument()
  })
})

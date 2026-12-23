import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef, useState } from 'react'
import { Timeline, type TimelineEvent } from './timeline.js'

const now = new Date(2026, 11, 1, 15, 0)

const events: TimelineEvent[] = [
  { id: 'e1', kind: 'system', at: new Date(2026, 10, 12, 11, 2), title: 'Order ORD-1031 placed' },
  { id: 'e2', kind: 'change', at: new Date(2026, 11, 1, 14, 5), title: <><strong>Lena Hahn</strong> changed the plan</>, change: { from: 'Starter', to: 'Business' } },
  { id: 'e3', kind: 'note', at: new Date(2026, 10, 30, 16, 20), title: <><strong>Jonas Keller</strong> added a note</>, note: 'Customer asked for an invoice with their VAT number.' },
  { id: 'e4', kind: 'status', at: new Date(2026, 11, 1, 9, 41), title: 'Status set', badge: <span>Paid</span> },
]

const days = () => [...document.querySelectorAll('[data-slot=timeline-day]')].map((day) => day.textContent)

describe('Timeline', () => {
  it('lists events newest first, under day headings, with the time of day', () => {
    render(<Timeline aria-label="Activity" events={events} now={now} locale="en-GB" />)
    expect(days()).toEqual(['Today', 'Yesterday', 'Thu 12 Nov'])
    const items = within(screen.getByRole('list', { name: 'Activity' })).getAllByRole('article')
    expect(items.map((item) => item.querySelector('time')?.textContent)).toEqual(['14:05', '09:41', '16:20', '11:02'])
    expect(items[0]!.querySelector('time')).toHaveAttribute('datetime', events[1]!.at.toISOString())
  })

  it('writes the time the way the locale does: 09:41 on a 24-hour clock, 9:41 AM on a 12-hour one', () => {
    const { unmount } = render(<Timeline aria-label="Activity" events={[events[3]!]} now={now} locale="de-DE" />)
    expect(document.querySelector('time')).toHaveTextContent('09:41')
    unmount()
    render(<Timeline aria-label="Activity" events={[events[3]!]} now={now} locale="en-US" />)
    expect(document.querySelector('time')).toHaveTextContent('9:41 AM')
    expect(document.querySelector('time')?.textContent).not.toMatch(/^0/)
  })

  it('shows a change as from → to, a status as its Badge, and a note under the line', () => {
    render(<Timeline aria-label="Activity" events={events} now={now} locale="en-GB" />)
    expect(screen.getByText('Starter').closest('[data-slot=timeline-change]')).toHaveTextContent('Starter → Business')
    expect(screen.getByText('Paid')).toBeInTheDocument()
    expect(screen.getByText(/VAT number/).closest('[data-slot=timeline-note]')).toHaveClass('line-clamp-3')
  })

  it('offers Show more only for a note that overflows three lines, and expands it in place', async () => {
    const user = userEvent.setup()
    const scroll = vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(120)
    const client = vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(60)
    render(<Timeline aria-label="Activity" events={events} now={now} locale="en-GB" />)
    await user.click(screen.getByRole('button', { name: 'Show more' }))
    expect(screen.getByText(/VAT number/).closest('[data-slot=timeline-note]')).not.toHaveClass('line-clamp-3')
    expect(screen.getByRole('button', { name: 'Show less' })).toBeInTheDocument()
    scroll.mockRestore()
    client.mockRestore()
  })

  it('measures a note again when its container resizes', () => {
    const callbacks: (() => void)[] = []
    const Original = globalThis.ResizeObserver
    globalThis.ResizeObserver = class {
      constructor(callback: () => void) { callbacks.push(callback) }
      observe() {}
      unobserve() {}
      disconnect() {}
    } as unknown as typeof ResizeObserver
    const scroll = vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(60)
    const client = vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(60)
    render(<Timeline aria-label="Activity" events={events} now={now} locale="en-GB" />)
    expect(screen.queryByRole('button', { name: 'Show more' })).toBeNull()
    scroll.mockReturnValue(120)
    act(() => callbacks.forEach((callback) => callback()))
    expect(screen.getByRole('button', { name: 'Show more' })).toBeInTheDocument()
    scroll.mockRestore()
    client.mockRestore()
    globalThis.ResizeObserver = Original
  })

  it('keeps focus in place when loading older events fails', async () => {
    const user = userEvent.setup()
    const { rerender } = render(<Timeline aria-label="Activity" events={events} now={now} onShowOlder={() => {}} />)
    await user.click(screen.getByRole('button', { name: 'Show older' }))
    rerender(<Timeline aria-label="Activity" events={events} now={now} onShowOlder={() => {}} olderError />)
    expect(screen.getByRole('button', { name: 'Retry' })).toHaveFocus()
  })

  it('says when nothing has happened yet', () => {
    render(<Timeline aria-label="Activity" events={[]} now={now} />)
    expect(screen.getByText('No activity yet')).toBeInTheDocument()
  })

  it('shows loading politely, and an error with Retry', async () => {
    const user = userEvent.setup()
    const onRetry = vi.fn()
    const { rerender } = render(<Timeline aria-label="Activity" events={[]} loading />)
    expect(screen.getByRole('status')).toHaveTextContent('Loading activity')
    rerender(<Timeline aria-label="Activity" events={[]} error onRetry={onRetry} />)
    await user.click(screen.getByRole('button', { name: 'Retry' }))
    expect(onRetry).toHaveBeenCalledOnce()
  })

  it('appends older events with Show older, which shows its own loading and error', async () => {
    const user = userEvent.setup()
    const onShowOlder = vi.fn()
    const { rerender } = render(<Timeline aria-label="Activity" events={events} now={now} onShowOlder={onShowOlder} />)
    await user.click(screen.getByRole('button', { name: 'Show older' }))
    expect(onShowOlder).toHaveBeenCalledOnce()
    rerender(<Timeline aria-label="Activity" events={events} now={now} onShowOlder={onShowOlder} showingOlder />)
    expect(screen.getByRole('button', { name: /Show older/ })).toHaveAttribute('aria-busy', 'true')
    rerender(<Timeline aria-label="Activity" events={events} now={now} onShowOlder={onShowOlder} olderError />)
    expect(screen.getByText('Could not load older activity.')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Retry' }))
    expect(onShowOlder).toHaveBeenCalledTimes(2)
  })

  it('moves focus to the first older event once it loads, so focus survives the button leaving', async () => {
    const user = userEvent.setup()
    const latest = events.slice(1)
    const older = events.slice(0, 1)
    function Paged() {
      const [shown, setShown] = useState(latest)
      const done = shown.length > latest.length
      return <Timeline aria-label="Activity" events={shown} now={now} onShowOlder={done ? undefined : () => setShown([...latest, ...older])} />
    }
    render(<Paged />)
    await user.click(screen.getByRole('button', { name: 'Show older' }))
    expect(screen.queryByRole('button', { name: 'Show older' })).toBeNull()
    expect(document.activeElement).toHaveTextContent('Order ORD-1031 placed')
    expect(document.activeElement).toHaveAttribute('data-slot', 'timeline-event')
  })

  it('does not take focus for a new event after an empty older page', async () => {
    const user = userEvent.setup()
    const latest = events.slice(1)
    function Paged({ extra = [] as TimelineEvent[], older = false }) {
      return <><button type="button">Elsewhere</button><Timeline aria-label="Activity" events={[...latest, ...extra]} now={now} showingOlder={older} onShowOlder={() => {}} /></>
    }
    const { rerender } = render(<Paged />)
    await user.click(screen.getByRole('button', { name: 'Show older' }))
    rerender(<Paged older />)
    rerender(<Paged />)
    screen.getByRole('button', { name: 'Elsewhere' }).focus()
    rerender(<Paged extra={[{ id: 'e9', kind: 'system', at: new Date(2026, 11, 1, 14, 59), title: 'New event' }]} />)
    expect(screen.getByRole('button', { name: 'Elsewhere' })).toHaveFocus()
  })

  it('does not take focus for an older event that arrives after an empty older page', async () => {
    const user = userEvent.setup()
    const latest = events.slice(1)
    function Paged({ shown, older = false }: { shown: TimelineEvent[]; older?: boolean }) {
      return <><button type="button">Elsewhere</button><Timeline aria-label="Activity" events={shown} now={now} showingOlder={older} onShowOlder={() => {}} /></>
    }
    const { rerender } = render(<Paged shown={latest} />)
    await user.click(screen.getByRole('button', { name: 'Show older' }))
    rerender(<Paged shown={latest} older />)
    rerender(<Paged shown={latest} />)
    screen.getByRole('button', { name: 'Elsewhere' }).focus()
    rerender(<Paged shown={[...latest, events[0]!]} />)
    expect(screen.getByRole('button', { name: 'Elsewhere' })).toHaveFocus()
  })

  it('does not pick a newer event that arrives during the fetch as the first older one', async () => {
    const user = userEvent.setup()
    const latest = events.slice(1)
    const newer: TimelineEvent = { id: 'e9', kind: 'system', at: new Date(2026, 11, 1, 14, 59), title: 'New event' }
    function Paged({ shown }: { shown: TimelineEvent[] }) {
      return <Timeline aria-label="Activity" events={shown} now={now} onShowOlder={() => {}} />
    }
    const { rerender } = render(<Paged shown={latest} />)
    await user.click(screen.getByRole('button', { name: 'Show older' }))
    rerender(<Paged shown={[newer, ...latest, events[0]!]} />)
    expect(document.activeElement).toHaveTextContent('Order ORD-1031 placed')
  })

  it('keeps the props of an empty timeline', () => {
    render(<Timeline events={[]} data-testid="activity" id="activity" />)
    expect(screen.getByTestId('activity')).toHaveAttribute('id', 'activity')
  })

  it('tells assistive tech whether a note is expanded', async () => {
    const user = userEvent.setup()
    vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(120)
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(60)
    render(<Timeline aria-label="Activity" events={events} now={now} />)
    const toggle = screen.getByRole('button', { name: 'Show more' })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await user.click(toggle)
    expect(screen.getByRole('button', { name: 'Show less' })).toHaveAttribute('aria-expanded', 'true')
    vi.restoreAllMocks()
  })

  it('moves the time under the event below 480px', () => {
    render(<Timeline aria-label="Activity" events={events} now={now} />)
    expect(document.querySelector('[data-slot=timeline]')).toHaveClass('@container')
    expect(document.querySelector('[data-slot=timeline-event]')).toHaveClass('@max-[480px]:flex-col')
  })
})

describe('Timeline labels', () => {
  const german = {
    loading: 'Aktivität wird geladen',
    error: 'Aktivität konnte nicht geladen werden.',
    retry: 'Erneut versuchen',
    emptyTitle: 'Noch keine Aktivität',
    emptyDescription: 'Änderungen und Notizen erscheinen hier.',
    showOlder: 'Ältere anzeigen',
    olderError: 'Ältere Aktivität konnte nicht geladen werden.',
    showMore: 'Mehr anzeigen',
    showLess: 'Weniger anzeigen',
  }

  it('takes every word from labels', async () => {
    const user = userEvent.setup()
    const onRetry = vi.fn()
    const { rerender } = render(<Timeline events={[]} loading labels={german} />)
    expect(screen.getByRole('status')).toHaveTextContent('Aktivität wird geladen')
    rerender(<Timeline events={[]} error onRetry={onRetry} labels={german} />)
    expect(screen.getByRole('status')).toHaveTextContent('Aktivität konnte nicht geladen werden.')
    await user.click(screen.getByRole('button', { name: 'Erneut versuchen' }))
    expect(onRetry).toHaveBeenCalledOnce()
    rerender(<Timeline events={[]} labels={german} />)
    expect(screen.getByText('Noch keine Aktivität')).toBeInTheDocument()
    expect(screen.getByText('Änderungen und Notizen erscheinen hier.')).toBeInTheDocument()
    rerender(<Timeline events={events} now={now} labels={german} onShowOlder={() => {}} />)
    expect(screen.getByRole('button', { name: 'Ältere anzeigen' })).toBeInTheDocument()
    rerender(<Timeline events={events} now={now} labels={german} onShowOlder={() => {}} olderError />)
    expect(screen.getByRole('status')).toHaveTextContent('Ältere Aktivität konnte nicht geladen werden.')
    expect(screen.getByRole('button', { name: 'Erneut versuchen' })).toBeInTheDocument()
  })

  it('names the note toggle from labels', async () => {
    const user = userEvent.setup()
    const scrollHeight = vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(100)
    render(<Timeline events={[events[2]!]} now={now} labels={german} />)
    await user.click(screen.getByRole('button', { name: 'Mehr anzeigen' }))
    expect(screen.getByRole('button', { name: 'Weniger anzeigen' })).toBeInTheDocument()
    scrollHeight.mockRestore()
  })
})

describe('Timeline focus and name', () => {
  it('does not take focus from a control the person moved to while older events loaded', async () => {
    const user = userEvent.setup()
    const view = (shown: TimelineEvent[]) => (
      <><button type="button">Elsewhere</button><Timeline aria-label="Activity" events={shown} now={now} onShowOlder={() => {}} /></>
    )
    const { rerender } = render(view(events.slice(1)))
    await user.click(screen.getByRole('button', { name: 'Show older' }))
    screen.getByRole('button', { name: 'Elsewhere' }).focus()
    rerender(view(events))
    expect(screen.getByRole('button', { name: 'Elsewhere' })).toHaveFocus()
  })

  it('gives aria-labelledby to the list, not the wrapper', () => {
    render(<><h2 id="h">Activity</h2><Timeline aria-labelledby="h" events={events} now={now} /></>)
    expect(screen.getByRole('list', { name: 'Activity' })).toBeInTheDocument()
    expect(document.querySelector('[data-slot=timeline]')).not.toHaveAttribute('aria-labelledby')
  })
})

describe('Timeline focus in a dialog', () => {
  it('recovers focus that a dialog moved to itself when the button left', async () => {
    const user = userEvent.setup()
    const view = (shown: TimelineEvent[], done = false) => (
      <div tabIndex={-1} role="dialog" aria-label="Panel"><Timeline aria-label="Activity" events={shown} now={now} onShowOlder={done ? undefined : () => {}} /></div>
    )
    const { rerender } = render(view(events.slice(1)))
    await user.click(screen.getByRole('button', { name: 'Show older' }))
    screen.getByRole('dialog').focus()
    rerender(view(events, true))
    expect(document.activeElement).toHaveAttribute('data-slot', 'timeline-event')
    expect(document.activeElement).toHaveClass('focus-visible:ring-2')
  })
})

describe('Timeline with a ref from its parent', () => {
  it('still moves focus to the first older event, and fills the ref', async () => {
    const user = userEvent.setup()
    const ref = createRef<HTMLDivElement>()
    const latest = events.slice(1)
    function Paged() {
      const [shown, setShown] = useState(latest)
      const done = shown.length > latest.length
      return <Timeline ref={ref} aria-label="Activity" events={shown} now={now} onShowOlder={done ? undefined : () => setShown([...latest, ...events.slice(0, 1)])} />
    }
    render(<Paged />)
    await user.click(screen.getByRole('button', { name: 'Show older' }))
    expect(document.activeElement).toHaveAttribute('data-slot', 'timeline-event')
    expect(ref.current).toHaveAttribute('data-slot', 'timeline')
  })
})

import { Badge, Timeline, type TimelineEvent } from 'design-system'
import { useState } from 'react'

const day = (daysAgo: number, hours: number, minutes: number) => {
  const date = new Date()
  date.setDate(date.getDate() - daysAgo)
  date.setHours(hours, minutes, 0, 0)
  return date
}

const latest: TimelineEvent[] = [
  { id: 'a1', kind: 'change', at: day(0, 14, 5), title: <><strong>Lena Hahn</strong> changed the plan</>, change: { from: 'Starter', to: 'Business' } },
  { id: 'a2', kind: 'status', at: day(0, 9, 41), title: <>Invoice INV-2041 marked as paid</>, badge: <Badge variant="success">Paid</Badge> },
  {
    id: 'a3',
    kind: 'note',
    at: day(1, 16, 20),
    title: <><strong>Jonas Keller</strong> added a note</>,
    note: 'Customer asked for an invoice with their VAT number. They also want future invoices sent to the accounts team instead of the main contact, and asked whether we can split the next invoice across two cost centres. I said we would confirm by Friday.',
  },
  { id: 'a4', kind: 'system', at: day(1, 11, 2), title: 'Order ORD-1031 placed' },
]

const older: TimelineEvent[] = [
  { id: 'a5', kind: 'change', at: day(9, 10, 15), title: <><strong>Mira Schulz</strong> changed the billing email</>, change: { from: 'info@example.com', to: 'accounts@example.com' } },
  { id: 'a6', kind: 'system', at: day(21, 8, 0), title: 'Account created' },
]

export default function CustomerActivity() {
  const [events, setEvents] = useState(latest)
  const [showingOlder, setShowingOlder] = useState(false)
  const done = events.length > latest.length

  function showOlder() {
    setShowingOlder(true)
    setTimeout(() => {
      setEvents([...latest, ...older])
      setShowingOlder(false)
    }, 800)
  }

  return (
    <div className="max-w-xl p-4">
      <Timeline aria-label="Activity" events={events} onShowOlder={done ? undefined : showOlder} showingOlder={showingOlder} />
    </div>
  )
}

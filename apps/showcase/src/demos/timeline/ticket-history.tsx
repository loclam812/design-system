import { Badge, Timeline, type TimelineEvent } from 'design-system'

const at = (hours: number, minutes: number) => {
  const date = new Date()
  date.setHours(hours, minutes, 0, 0)
  return date
}

const events: TimelineEvent[] = [
  { id: 't1', kind: 'status', at: at(11, 30), title: <><strong>Sara Lind</strong> set the status</>, badge: <Badge variant="warning">Waiting on customer</Badge> },
  { id: 't2', kind: 'note', at: at(11, 28), title: <><strong>Sara Lind</strong> added an internal note</>, note: 'Asked for the order number; the refund needs it.' },
  { id: 't3', kind: 'change', at: at(10, 2), title: <><strong>Tom Berg</strong> reassigned the ticket</>, change: { from: 'Tom Berg', to: 'Sara Lind' } },
  { id: 't4', kind: 'system', at: at(9, 14), title: 'Ticket opened from email' },
]

export default function TicketHistory() {
  return (
    <div className="w-80 p-4">
      <Timeline aria-label="Ticket history" events={events} />
    </div>
  )
}

import { NotificationCenter, type NotificationItem } from 'design-system'
import { useState } from 'react'

const hoursAgo = (hours: number) => new Date(Date.now() - hours * 3_600_000)

const latest: NotificationItem[] = [
  { id: 'n1', at: hoursAgo(0.2), href: '#ord-1021', unread: true, title: <><strong>Jonas Keller</strong> replied on ORD-1021</> },
  { id: 'n2', at: hoursAgo(2), href: '#inv-2041', unread: true, title: 'Payment for INV-2041 failed' },
  { id: 'n3', at: hoursAgo(5), href: '#t-88', unread: true, title: <><strong>Tom Berg</strong> assigned you ticket T-88</> },
  { id: 'n4', at: hoursAgo(26), href: '#export', title: 'Export "November orders" is ready' },
]

const older: NotificationItem[] = [
  { id: 'n5', at: hoursAgo(80), href: '#c-4471', title: <><strong>Lena Hahn</strong> changed the plan of Ana Weber</> },
]

export default function Inbox() {
  const [items, setItems] = useState(latest)
  const [showingOlder, setShowingOlder] = useState(false)
  const read = (id?: string) => setItems((all) => all.map((item) => (id === undefined || item.id === id ? { ...item, unread: false } : item)))

  return (
    <div className="flex justify-end p-4">
      <NotificationCenter
        notifications={items}
        onOpen={(item, event) => {
          event.preventDefault()
          read(item.id)
        }}
        onMarkAllRead={() => read()}
        showingOlder={showingOlder}
        onShowOlder={
          items.length > latest.length
            ? undefined
            : () => {
                setShowingOlder(true)
                setTimeout(() => {
                  setItems((all) => [...all, ...older])
                  setShowingOlder(false)
                }, 800)
              }
        }
      />
    </div>
  )
}

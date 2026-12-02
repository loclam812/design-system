import { DropdownMenuItem, EmptyState, List, ListItem, Button } from 'design-system'
import { HardDrive, MessageSquare, Plug, Receipt } from 'lucide-react'
import { useState } from 'react'

const start = [
  { id: 'slack', icon: <MessageSquare />, title: 'Slack', description: 'Posts new orders to #sales', since: 'Nov 3' },
  { id: 'drive', icon: <HardDrive />, title: 'Google Drive', description: 'Saves invoices as PDF', since: 'Oct 18' },
  { id: 'stripe', icon: <Receipt />, title: 'Stripe', description: 'Takes card payments', since: 'Sep 2' },
]

export default function Apps() {
  const [apps, setApps] = useState(start)
  return (
    <div className="w-full max-w-lg rounded-lg border border-border bg-surface">
      <List
        aria-label="Connected apps"
        empty={<EmptyState icon={<Plug />} title="No apps connected" description="Connect an app to sync orders and invoices." action={<Button size="sm" variant="outline" onClick={() => setApps(start)}>Reconnect all</Button>} />}
      >
        {apps.map((app) => (
          <ListItem
            key={app.id}
            id={app.id}
            leading={app.icon}
            title={app.title}
            description={app.description}
            trailing={`Connected ${app.since}`}
            actionsLabel={`Actions for ${app.title}`}
            actions={<DropdownMenuItem onSelect={() => setApps((all) => all.filter((item) => item.id !== app.id))}>Disconnect</DropdownMenuItem>}
          />
        ))}
      </List>
    </div>
  )
}

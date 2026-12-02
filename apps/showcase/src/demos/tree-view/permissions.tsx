import { TreeView, type TreeViewItem } from 'design-system'
import { useState } from 'react'

const items: TreeViewItem[] = [
  {
    id: 'patients',
    label: 'Patients',
    children: [
      { id: 'patients.view', label: 'View records' },
      { id: 'patients.edit', label: 'Edit records' },
      { id: 'patients.upload', label: 'Upload documents' },
    ],
  },
  {
    id: 'schedule',
    label: 'Schedule',
    children: [
      { id: 'schedule.view', label: 'View the schedule' },
      { id: 'schedule.book', label: 'Book appointments' },
    ],
  },
  {
    id: 'billing',
    label: 'Billing',
    children: [
      { id: 'billing.view', label: 'View invoices' },
      { id: 'billing.refund', label: 'Issue refunds (owner only)', disabled: true },
    ],
  },
]

export default function Permissions() {
  const [selected, setSelected] = useState(['patients.view', 'schedule', 'schedule.view', 'schedule.book'])
  return (
    <div className="grid w-full max-w-sm gap-3">
      <div className="rounded-lg border border-border bg-surface p-1">
        <TreeView
          aria-label="Permissions for Reception"
          items={items}
          selectionMode="multiple"
          selected={selected}
          onSelectedChange={setSelected}
          defaultExpanded={['patients', 'schedule', 'billing']}
        />
      </div>
      <p className="text-small text-fg-muted">{selected.filter((id) => id.includes('.')).length} permissions</p>
    </div>
  )
}

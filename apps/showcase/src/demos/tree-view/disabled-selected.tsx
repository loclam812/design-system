import { TreeView, type TreeViewItem } from 'baseplate-ui'
import { FileText, Folder } from 'lucide-react'

const file = <FileText aria-hidden />

const items: TreeViewItem[] = [
  {
    id: 'archive',
    label: 'Archive',
    icon: <Folder aria-hidden />,
    children: [
      { id: 'billing', label: 'Billing 2024', icon: file, disabled: true },
      { id: 'letters', label: 'Letters 2024', icon: file },
    ],
  },
]

export default function DisabledSelected() {
  return (
    <div className="w-full max-w-xs rounded-lg border border-border bg-surface p-1">
      <TreeView aria-label="Locked archive" items={items} selectionMode="single" defaultSelected={['billing']} defaultExpanded={['archive']} />
    </div>
  )
}

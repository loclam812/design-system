import { TreeView, type TreeViewItem } from 'design-system'
import { FileText, Folder } from 'lucide-react'
import { useState } from 'react'

const folder = <Folder aria-hidden />
const file = <FileText aria-hidden />

const items: TreeViewItem[] = [
  {
    id: 'documents',
    label: 'Documents',
    icon: folder,
    children: [
      { id: '2025', label: '2025', icon: folder, children: [{ id: '2025-labs', label: 'Lab reports', icon: file }] },
      {
        id: '2026',
        label: '2026',
        icon: folder,
        children: [
          { id: 'labs', label: 'Lab reports', icon: file },
          { id: 'referrals', label: 'Überweisungen an Fachärzte und Kliniken im Umkreis', icon: file },
          { id: 'letters', label: 'Letters', icon: file },
          { id: 'locked', label: 'Billing (no access)', icon: file, disabled: true },
        ],
      },
    ],
  },
  { id: 'images', label: 'Images', icon: folder, children: [{ id: 'xray', label: 'X-ray, Nov 14', icon: file }] },
]

export default function Folders() {
  const [selected, setSelected] = useState(['labs'])
  return (
    <div className="grid w-full max-w-xs gap-3">
      <div className="rounded-lg border border-border bg-surface p-1">
        <TreeView aria-label="Folders" items={items} selectionMode="single" selected={selected} onSelectedChange={setSelected} defaultExpanded={['documents', '2026']} />
      </div>
      <p className="text-small text-fg-muted">Open: {selected[0]}</p>
    </div>
  )
}

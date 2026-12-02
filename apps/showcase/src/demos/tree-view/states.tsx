import { Button, EmptyState, TreeView, type TreeViewItem } from 'design-system'
import { FolderOpen } from 'lucide-react'
import { useState } from 'react'

export default function States() {
  const [archive, setArchive] = useState<'idle' | 'loading' | 'done'>('idle')
  const items: TreeViewItem[] = [
    {
      id: 'archive',
      label: 'Archive',
      hasChildren: true,
      children: archive === 'done' ? [{ id: 'scan-2019', label: 'Scan 2019' }, { id: 'scan-2020', label: 'Scan 2020' }] : undefined,
    },
    { id: 'old', label: 'Old letters', hasChildren: true, error: true },
  ]
  return (
    <div className="grid w-full max-w-3xl gap-6 md:grid-cols-2">
      <div className="rounded-lg border border-border bg-surface p-1">
        <TreeView
          aria-label="Server folders"
          items={items}
          defaultExpanded={['old']}
          onLoadChildren={(id) => {
            if (id !== 'archive' || archive !== 'idle') return
            setArchive('loading')
            setTimeout(() => setArchive('done'), 1500)
          }}
        />
      </div>
      <div className="rounded-lg border border-border bg-surface">
        <TreeView
          aria-label="Folders"
          items={[]}
          empty={<EmptyState icon={<FolderOpen />} title="No folders yet" description="Folders appear here once documents are filed." action={<Button size="sm" variant="outline">New folder</Button>} />}
        />
      </div>
    </div>
  )
}

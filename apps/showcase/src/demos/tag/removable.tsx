import { Button, Tag, TagGroup } from 'design-system'
import { useState } from 'react'

const start = ['Wholesale', 'Newsletter', 'Net 30', 'EU VAT', 'Key account']

export default function Removable() {
  const [tags, setTags] = useState(start)
  return (
    <div className="grid max-w-md justify-items-start gap-3">
      <TagGroup aria-label="Customer tags" onRemove={(id) => setTags((all) => all.filter((tag) => tag !== id))} labels={{ empty: 'No tags yet' }}>
        {tags.map((tag) => <Tag key={tag} id={tag}>{tag}</Tag>)}
      </TagGroup>
      <p className="text-small text-fg-muted">Tab in, use ← → and Delete; or click a ×.</p>
      {tags.length < start.length && <Button variant="outline" size="sm" onClick={() => setTags(start)}>Reset</Button>}
    </div>
  )
}

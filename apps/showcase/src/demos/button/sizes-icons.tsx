import { Button } from 'design-system'
import { MoreHorizontal, Plus, Trash2 } from 'lucide-react'

export default function SizesAndIcons() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button size="sm">Small</Button>
      <Button>Medium</Button>
      <Button size="lg">Large</Button>
      <Button><Plus />Book appointment</Button>
      <Button variant="outline" iconOnly aria-label="Add"><Plus /></Button>
      <Button variant="ghost" iconOnly aria-label="More options"><MoreHorizontal /></Button>
      <Button variant="danger" iconOnly aria-label="Delete"><Trash2 /></Button>
    </div>
  )
}

import { Badge } from 'design-system'

export default function Variants() {
  return (
    <div className="flex flex-wrap gap-2">
      <Badge>Draft</Badge>
      <Badge variant="primary">New</Badge>
      <Badge variant="info">Synced</Badge>
      <Badge variant="success">Approved</Badge>
      <Badge variant="warning">In review</Badge>
      <Badge variant="danger">Rejected</Badge>
      <Badge dot={false}>No dot</Badge>
    </div>
  )
}

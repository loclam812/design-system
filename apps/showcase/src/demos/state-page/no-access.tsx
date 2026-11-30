import { Button, StatePage } from 'design-system'
import { Lock } from 'lucide-react'

export default function NoAccess() {
  return (
    <StatePage
      headingLevel={3}
      icon={<Lock />}
      title="You do not have access"
      description="Ask a clinic administrator to grant you access to patient records."
      actions={<Button variant="outline" asChild><a href="#today">Go to Today</a></Button>}
    />
  )
}

import { Button, StatePage } from 'design-system'

export default function NotFound() {
  return (
    <StatePage
      headingLevel={3}
      code="404"
      title="Page not found"
      description="The page was moved or never existed. Your data is safe."
      actions={<Button asChild><a href="#today">Go to Today</a></Button>}
    />
  )
}

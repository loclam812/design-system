import { Button } from 'design-system'
import { Link } from 'react-router'
import { PageHeading } from './page-heading'

export function NotFound({ backTo = '/', backLabel = 'Back to home' }: { backTo?: string; backLabel?: string }) {
  return (
    <div className="grid justify-items-start gap-6">
      <PageHeading title="Not found">We could not find that page. It may have moved or never existed.</PageHeading>
      <Button asChild variant="secondary">
        <Link to={backTo}>{backLabel}</Link>
      </Button>
    </div>
  )
}

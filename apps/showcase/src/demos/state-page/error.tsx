import { Button, StatePage } from 'design-system'

export default function ErrorPage() {
  return (
    <StatePage
      headingLevel={3}
      code="Reference 7F3A-91C2"
      title="Something went wrong"
      description="We could not load this page. Nothing was lost. Quote the reference if you contact support."
      actions={
        <>
          <Button>Try again</Button>
          <Button variant="outline">Contact support</Button>
        </>
      }
    />
  )
}

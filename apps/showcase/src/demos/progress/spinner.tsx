import { Button, Spinner } from 'design-system'

export default function SpinnerDemo() {
  return (
    <div className="flex items-center gap-4 text-fg-muted">
      <Spinner />
      <Spinner className="size-6 border-[3px] text-primary" />
      <Button variant="outline" disabled><Spinner />Loading patients</Button>
    </div>
  )
}

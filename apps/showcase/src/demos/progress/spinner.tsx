import { Button, Spinner } from 'baseplate-ui'

export default function SpinnerDemo() {
  return (
    <div className="flex items-center gap-4 text-fg-muted">
      <Spinner />
      <span className="text-primary"><Spinner className="size-6" /></span>
      <Button variant="outline" disabled><Spinner />Loading patients</Button>
    </div>
  )
}

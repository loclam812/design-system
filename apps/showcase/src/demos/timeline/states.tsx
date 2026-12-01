import { Timeline } from 'design-system'

export default function States() {
  return (
    <div className="grid gap-8 p-4 md:grid-cols-3">
      <Timeline aria-label="Activity, loading" events={[]} loading />
      <Timeline aria-label="Activity, empty" events={[]} />
      <Timeline aria-label="Activity, error" events={[]} error onRetry={() => {}} />
    </div>
  )
}

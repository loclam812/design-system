import { NotificationCenter } from 'design-system'

export default function States() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-6 p-4 text-small text-fg-muted">
      <span className="flex items-center gap-1">Loading <NotificationCenter label="Notifications, loading" notifications={[]} loading /></span>
      <span className="flex items-center gap-1">Error <NotificationCenter label="Notifications, error" notifications={[]} error onRetry={() => {}} /></span>
      <span className="flex items-center gap-1">Empty <NotificationCenter label="Notifications, empty" notifications={[]} /></span>
    </div>
  )
}

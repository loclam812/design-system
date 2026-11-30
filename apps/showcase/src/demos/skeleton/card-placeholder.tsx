import { Skeleton } from 'design-system'

export default function CardPlaceholder() {
  return (
    <div className="grid w-80 gap-3 rounded-lg border border-border bg-surface p-4">
      <Skeleton className="h-4 w-1/2" />
      <Skeleton />
      <Skeleton className="w-5/6" />
    </div>
  )
}

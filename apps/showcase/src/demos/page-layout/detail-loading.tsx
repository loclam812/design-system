import { Card, CardContent, Page, Skeleton } from 'design-system'

export default function DetailLoading() {
  return (
    <Page aria-busy="true">
      <span role="status" className="sr-only">Loading the order…</span>
      <div className="flex items-center gap-4">
        <Skeleton className="size-12" />
        <div className="grid gap-2">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="w-32" />
        </div>
      </div>
      <Skeleton className="h-8 w-64" />
      {[0, 1].map((card) => (
        <Card key={card}>
          <CardContent className="grid gap-3">
            <Skeleton className="w-40" />
            <Skeleton />
            <Skeleton className="w-3/4" />
          </CardContent>
        </Card>
      ))}
    </Page>
  )
}

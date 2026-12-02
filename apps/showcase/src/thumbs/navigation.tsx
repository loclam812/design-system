import {
  Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, Link, NotificationCenter, Pagination, Tabs, TabsContent, TabsList, TabsTrigger,
} from 'design-system'

export function TabsThumb() {
  return (
    <Tabs defaultValue="visits" className="w-64">
      <TabsList aria-label="Patient">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="visits">Visits</TabsTrigger>
        <TabsTrigger value="documents">Documents</TabsTrigger>
      </TabsList>
      <TabsContent value="visits" className="pt-3 text-small text-fg-muted">Past and upcoming visits.</TabsContent>
    </Tabs>
  )
}

export function BreadcrumbThumb() {
  return (
    <Breadcrumb>
      <BreadcrumbItem><BreadcrumbLink asChild><span>Home</span></BreadcrumbLink></BreadcrumbItem>
      <BreadcrumbItem><BreadcrumbLink asChild><span>Patients</span></BreadcrumbLink></BreadcrumbItem>
      <BreadcrumbItem><BreadcrumbPage>Anna Meyer</BreadcrumbPage></BreadcrumbItem>
    </Breadcrumb>
  )
}

export function PaginationThumb() {
  return <Pagination page={6} pageCount={12} onPageChange={() => {}} />
}

export function NotificationCenterThumb() {
  const unread = [0, 1, 2].map((index) => ({ id: String(index), at: new Date(2026, 11, 2, 9, index), href: '#', unread: true, title: `Update ${index + 1}` }))
  return (
    <div className="flex w-64 items-center justify-end gap-2 rounded-lg border border-border bg-surface px-3 py-2">
      <span className="mr-auto text-small text-fg-muted">App bar</span>
      <NotificationCenter notifications={unread} />
    </div>
  )
}

export function LinkThumb() {
  return (
    <div className="grid w-60 gap-2 text-body">
      <p>Read the <Link asChild inline><span>refund policy</span></Link> first.</p>
      <Link asChild><span>Open the orders</span></Link>
    </div>
  )
}

import {
  Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, Pagination, Tabs, TabsContent, TabsList, TabsTrigger,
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

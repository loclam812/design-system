import { BottomNav, BottomNavItem, Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, Link, NotificationCenter, Pagination, Tabs, TabsContent, TabsList, TabsTrigger, TopNav, TopNavItem } from 'baseplate-ui'
import { CalendarDays, LayoutDashboard, Users } from 'lucide-react'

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
      <span className="me-auto text-small text-fg-muted">App bar</span>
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

export function TopNavThumb() {
  return (
    <div className="flex h-14 w-64 rounded-md border border-border bg-surface px-3">
      <TopNav aria-label="Thumbnail">
        <TopNavItem asChild><span>Today</span></TopNavItem>
        <TopNavItem asChild active><span>Patients</span></TopNavItem>
        <TopNavItem asChild><span>Team</span></TopNavItem>
      </TopNav>
    </div>
  )
}

export function BottomNavThumb() {
  return (
    <div className="w-64 overflow-hidden rounded-md border border-border">
      <BottomNav aria-label="Thumbnail">
        <BottomNavItem asChild active icon={<LayoutDashboard />}><span>Today</span></BottomNavItem>
        <BottomNavItem asChild icon={<Users />}><span>Patients</span></BottomNavItem>
        <BottomNavItem asChild icon={<CalendarDays />}><span>Team</span></BottomNavItem>
      </BottomNav>
    </div>
  )
}

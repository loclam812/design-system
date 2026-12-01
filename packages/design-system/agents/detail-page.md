# Detail page

Use when people read and act on one record, such as a customer or an order.

- Build the page on DetailLayout: a PageHeader with a breadcrumb, a leading Avatar when the record is a person, PageHeaderMeta and one primary action, then the alerts, then Tabs as children.
- Put safety-critical information in the alerts slot, so it sits above the tabs and never inside one.
- Put each tab body in a Card or a Table; split a tab that has a summary into PageColumns, main first and the summary in `aside`.
- Keep the same record identifiers in the header meta that people see in lists.
- While loading, show Skeletons with a `role="status"` text for screen readers; for not found, forbidden or an error, render a StatePage instead.

`detail-page.tsx`:

```tsx
import {
  Alert, AlertDescription, AlertTitle, Avatar, AvatarFallback, Badge, Breadcrumb, BreadcrumbItem, BreadcrumbLink,
  BreadcrumbPage, Button, Card, CardContent, CardHeader, CardTitle, DescriptionItem, DescriptionList, PageColumns,
  DetailLayout, PageHeader, PageHeaderMeta, Tabs, TabsContent, TabsList, TabsTrigger, Timeline, type TimelineEvent,
} from 'design-system'

const daysAgo = (days: number, hours: number, minutes: number) => {
  const date = new Date()
  date.setDate(date.getDate() - days)
  date.setHours(hours, minutes, 0, 0)
  return date
}

const activity: TimelineEvent[] = [
  { id: 'a1', kind: 'status', at: daysAgo(0, 9, 41), title: 'Payment for invoice INV-2041 failed', badge: <Badge variant="danger">Declined</Badge> },
  { id: 'a2', kind: 'change', at: daysAgo(1, 14, 5), title: <><strong>Lena Hahn</strong> changed the plan</>, change: { from: 'Starter', to: 'Business' } },
  { id: 'a3', kind: 'note', at: daysAgo(1, 11, 20), title: <><strong>Jonas Keller</strong> added a note</>, note: 'Customer asked for an invoice with their VAT number.' },
  { id: 'a4', kind: 'system', at: daysAgo(19, 10, 2), title: 'Order ORD-1031 placed' },
]

export default function DetailPage() {
  return (
    <DetailLayout
      header={
        <PageHeader
          breadcrumb={
            <Breadcrumb>
              <BreadcrumbItem><BreadcrumbLink href="/customers">Customers</BreadcrumbLink></BreadcrumbItem>
              <BreadcrumbItem><BreadcrumbPage>Ana Weber</BreadcrumbPage></BreadcrumbItem>
            </Breadcrumb>
          }
          leading={<Avatar size="lg"><AvatarFallback>Ana Weber</AvatarFallback></Avatar>}
          title="Ana Weber"
          meta={
            <PageHeaderMeta>
              <span>C-4471</span>
              <span aria-hidden>·</span>
              <span>Business plan</span>
              <Badge variant="success">Active</Badge>
            </PageHeaderMeta>
          }
          secondaryActions={[{ label: 'Export data', onSelect: () => {} }]}
          actions={<Button>New order</Button>}
        />
      }
      alerts={
        <Alert variant="warning">
          <AlertTitle>Payment failed</AlertTitle>
          <AlertDescription>The last invoice was declined. Check the card on file before the next renewal.</AlertDescription>
        </Alert>
      }
    >
      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="orders">Orders</TabsTrigger>
          <TabsTrigger value="documents">Documents</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
        </TabsList>
        <TabsContent value="overview">
          <PageColumns
            aside={
              <Card>
                <CardHeader><CardTitle>Summary</CardTitle></CardHeader>
                <CardContent>
                  <DescriptionList>
                    <DescriptionItem label="Customer since">Mar 4, 2021</DescriptionItem>
                    <DescriptionItem label="Account manager">Lena Hahn</DescriptionItem>
                  </DescriptionList>
                </CardContent>
              </Card>
            }
          >
            <Card>
              <CardHeader><CardTitle>Recent orders</CardTitle></CardHeader>
              <CardContent>Order ORD-1031 on Nov 12. Refund for order ORD-1024 issued on Nov 14.</CardContent>
            </Card>
          </PageColumns>
        </TabsContent>
        <TabsContent value="orders">
          <Card>
            <CardHeader><CardTitle>Order history</CardTitle></CardHeader>
            <CardContent>Past and open orders.</CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="documents">
          <Card>
            <CardHeader><CardTitle>Documents</CardTitle></CardHeader>
            <CardContent>Invoices, contracts and signed forms.</CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="activity">
          <Card>
            <CardHeader><CardTitle>Activity</CardTitle></CardHeader>
            <CardContent><Timeline aria-label="Activity" events={activity} /></CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </DetailLayout>
  )
}
```

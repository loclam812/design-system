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
  BreadcrumbPage, Button, Card, type Comment, CommentThread, CardContent, CardHeader, CardTitle, DescriptionItem, DescriptionList, PageColumns,
  DetailLayout, LineChart, PageHeader, PageHeaderMeta, Tag, TagGroup, Tabs, TabsContent, TabsList, TabsTrigger, Timeline, type TimelineEvent,
} from 'design-system'
import { useState } from 'react'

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

const lena = { name: 'Lena Hahn' }
const firstComments: Comment[] = [
  { id: 'n1', author: { name: 'Jonas Keller' }, at: daysAgo(1, 11, 24), body: 'She asked for the VAT number on every invoice. Can billing set that up?' },
  { id: 'n2', author: lena, mine: true, at: daysAgo(1, 12, 2), body: 'Done for the next renewal.' },
]

export default function DetailPage() {
  const [comments, setComments] = useState(firstComments)
  const [tags, setTags] = useState(['Wholesale', 'Newsletter', 'Net 30', 'EU VAT'])

  function send(body: string) {
    const comment: Comment = { id: crypto.randomUUID(), author: lena, mine: true, at: new Date(), body, status: 'sending' }
    setComments((all) => [...all, comment])
    setTimeout(() => setComments((all) => all.map((item) => (item.id === comment.id ? { ...item, status: undefined } : item))), 600)
  }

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
              <>
                <Card>
                  <CardHeader><CardTitle headingLevel={2}>Summary</CardTitle></CardHeader>
                  <CardContent>
                    <DescriptionList>
                      <DescriptionItem label="Customer since">Mar 4, 2021</DescriptionItem>
                      <DescriptionItem label="Account manager">Lena Hahn</DescriptionItem>
                    </DescriptionList>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader><CardTitle headingLevel={2}>Tags</CardTitle></CardHeader>
                  <CardContent>
                    <TagGroup aria-label="Customer tags" onRemove={(id) => setTags((all) => all.filter((tag) => tag !== id))}>
                      {tags.map((tag) => <Tag key={tag} id={tag}>{tag}</Tag>)}
                    </TagGroup>
                  </CardContent>
                </Card>
              </>
            }
          >
            <Card>
              <CardHeader><CardTitle headingLevel={2}>Recent orders</CardTitle></CardHeader>
              <CardContent>Order ORD-1031 on Nov 12. Refund for order ORD-1024 issued on Nov 14.</CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle headingLevel={2}>Monthly spend</CardTitle></CardHeader>
              <CardContent>
                <LineChart
                  title="Monthly spend"
                  labels={['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov']}
                  series={[{ name: 'Spend', values: [210, 340, 180, 420, 390, 510] }]}
                  formatValue={(value) => `€ ${value}`}
                  labelHeading="Month"
                />
              </CardContent>
            </Card>
          </PageColumns>
        </TabsContent>
        <TabsContent value="orders">
          <Card>
            <CardHeader><CardTitle headingLevel={2}>Order history</CardTitle></CardHeader>
            <CardContent>Past and open orders.</CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="documents">
          <Card>
            <CardHeader><CardTitle headingLevel={2}>Documents</CardTitle></CardHeader>
            <CardContent>Invoices, contracts and signed forms.</CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="activity">
          <PageColumns
            aside={
              <Card>
                <CardHeader><CardTitle headingLevel={2}>Activity</CardTitle></CardHeader>
                <CardContent><Timeline aria-label="Activity" events={activity} /></CardContent>
              </Card>
            }
          >
            <Card>
              <CardHeader><CardTitle headingLevel={2}>Comments</CardTitle></CardHeader>
              <CardContent>
                <CommentThread
                  aria-label="Comments"
                  comments={comments}
                  onSend={send}
                  onEdit={(id, body) => setComments(comments.map((item) => (item.id === id ? { ...item, body, edited: true } : item)))}
                  onDelete={(id) => setComments(comments.filter((item) => item.id !== id))}
                />
              </CardContent>
            </Card>
          </PageColumns>
        </TabsContent>
      </Tabs>
    </DetailLayout>
  )
}
```

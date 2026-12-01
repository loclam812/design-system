# Dashboard

Use when people start their day: key figures, what needs attention, and a way into each list.

- Build the page on DashboardLayout: a PageHeader with the day or period, the key figures in `stats`, then the widgets.
- Show 2 to 6 figures as stacked DescriptionItems in one Card; give a figure a `change` with a `tone` only when it is good or bad news, and one `action` link to its list.
- Each widget is a Card with a title. A Table widget takes the full row; smaller Cards sit side by side in PageColumns.
- A widget that fails shows its message and Retry inside its Card; a widget with nothing to show holds an EmptyState.
- No charts: say the trend in the `change` text.

`dashboard-page.tsx`:

```tsx
import {
  Badge, Button, Card, CardContent, CardHeader, CardTitle, DashboardLayout, DescriptionItem, DescriptionList,
  PageHeader, Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from 'design-system'

const recentOrders = [
  { id: 'ORD-1031', customer: 'Ana Weber', total: '€ 84.00', status: 'Paid' },
  { id: 'ORD-1030', customer: 'Jonas Keller', total: '€ 129.50', status: 'Pending' },
  { id: 'ORD-1029', customer: 'Mira Schulz', total: '€ 42.90', status: 'Pending' },
] as const

export default function DashboardPage() {
  return (
    <DashboardLayout
      header={<PageHeader title="Today" description="Monday, December 1" actions={<Button>New order</Button>} />}
      stats={
        <Card>
          <CardContent>
            <DescriptionList layout="stacked" columns={4}>
              <DescriptionItem label="Revenue" unit="EUR" change="12% from last Monday" trend="up" tone="good">4,280</DescriptionItem>
              <DescriptionItem label="Orders to ship" action={<Button variant="link" asChild><a href="/orders">Open the orders</a></Button>}>18</DescriptionItem>
              <DescriptionItem label="Refunds this week" change="3 from last week" trend="up" tone="bad">5</DescriptionItem>
              <DescriptionItem label="Open tickets" change="4 from yesterday" trend="down" tone="good">7</DescriptionItem>
            </DescriptionList>
          </CardContent>
        </Card>
      }
    >
      <Card>
        <CardHeader><CardTitle>Recent orders</CardTitle></CardHeader>
        <CardContent>
          <Table aria-label="Recent orders">
            <TableHeader>
              <TableRow>
                <TableHead>Order</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead numeric>Total</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentOrders.map((row) => (
                <TableRow key={row.id}>
                  <TableCell>{row.id}</TableCell>
                  <TableCell>{row.customer}</TableCell>
                  <TableCell numeric>{row.total}</TableCell>
                  <TableCell><Badge variant={row.status === 'Paid' ? 'success' : 'neutral'}>{row.status}</Badge></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>To review</CardTitle></CardHeader>
        <CardContent>
          <DescriptionList>
            <DescriptionItem label="Returns">7</DescriptionItem>
            <DescriptionItem label="Reviews to answer">2</DescriptionItem>
          </DescriptionList>
        </CardContent>
      </Card>
    </DashboardLayout>
  )
}
```

# Dashboard

Use when people start their day: key figures, what needs attention, and a way into each list.

- Build the page on DashboardLayout: a PageHeader with the day or period, the key figures in `stats`, then the widgets.
- Show 2 to 6 figures as stacked DescriptionItems in one Card; give a figure a `change` with a `tone` only when it is good or bad news, and one `action` link to its list.
- Each widget is a Card with a title. A Table widget takes the full row; smaller Cards sit side by side in PageColumns.
- A widget that fails shows its message and Retry inside its Card; a widget with nothing to show holds an EmptyState.
- Say a trend in the `change` text. Its shape over time goes in the figure's `chart` slot as a Sparkline, or in a Card of its own as a LineChart or BarChart.

`dashboard-page.tsx`:

```tsx
import {
  Badge, BarChart, Button, Card, CardContent, CardHeader, CardTitle, DashboardLayout, DescriptionItem, DescriptionList,
  LineChart, List, ListItem, PageColumns, PageHeader, Sparkline, Table, TableBody, TableCell, TableHead, TableHeader, TableRow, Link,
} from 'baseplate-ui'
import { Star, Undo2 } from 'lucide-react'

const recentOrders = [
  { id: 'ORD-1031', customer: 'Ana Weber', total: '€ 84.00', status: 'Paid' },
  { id: 'ORD-1030', customer: 'Jonas Keller', total: '€ 129.50', status: 'Pending' },
  { id: 'ORD-1029', customer: 'Mira Schulz', total: '€ 42.90', status: 'Pending' },
] as const

const days = ['Nov 18', 'Nov 19', 'Nov 20', 'Nov 21', 'Nov 22', 'Nov 23', 'Nov 24', 'Nov 25', 'Nov 26', 'Nov 27', 'Nov 28', 'Nov 29', 'Nov 30', 'Dec 1']
const revenue = [3120, 3480, 2950, 3710, 4020, 2280, 1940, 3390, 3650, 3880, 4410, 2520, 2100, 4280]
const lastYear = [2890, 3010, 2760, 3200, 3350, 2050, 1720, 2980, 3140, 3300, 3520, 2240, 1880, 3820]
const ordersByStatus = [
  { label: 'Pending', value: 18 },
  { label: 'Paid', value: 41 },
  { label: 'Shipped', value: 33 },
  { label: 'Refunded', value: 5 },
]
const euros = (value: number) => `€ ${value.toLocaleString('en-US')}`

export default function DashboardPage() {
  return (
    <DashboardLayout
      header={<PageHeader title="Today" description="Monday, December 1" actions={<Button>New order</Button>} />}
      stats={
        <Card>
          <CardContent>
            <DescriptionList layout="stacked" columns={4}>
              <DescriptionItem label="Revenue" unit="EUR" change="12% from last Monday" trend="up" tone="good" chart={<Sparkline label="Revenue, last 14 days" values={revenue} />}>4,280</DescriptionItem>
              <DescriptionItem label="Orders to ship" action={<Link href="/orders">Open the orders</Link>}>18</DescriptionItem>
              <DescriptionItem label="Refunds this week" change="3 from last week" trend="up" tone="bad">5</DescriptionItem>
              <DescriptionItem label="Open tickets" change="4 from yesterday" trend="down" tone="good">7</DescriptionItem>
            </DescriptionList>
          </CardContent>
        </Card>
      }
    >
      <PageColumns
        aside={
          <Card>
            <CardHeader><CardTitle headingLevel={2}>Orders by status</CardTitle></CardHeader>
            <CardContent><BarChart title="Orders by status" data={ordersByStatus} labelHeading="Status" valueHeading="Orders" /></CardContent>
          </Card>
        }
      >
        <Card>
          <CardHeader><CardTitle headingLevel={2}>Revenue, last 14 days</CardTitle></CardHeader>
          <CardContent>
            <LineChart
              title="Revenue, last 14 days"
              labels={days}
              series={[{ name: 'This year', values: revenue }, { name: 'Last year', values: lastYear }]}
              formatValue={euros}
              labelHeading="Day"
            />
          </CardContent>
        </Card>
      </PageColumns>
      <Card>
        <CardHeader><CardTitle headingLevel={2}>Recent orders</CardTitle></CardHeader>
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
        <CardHeader><CardTitle headingLevel={2}>To review</CardTitle></CardHeader>
        <CardContent>
          <List aria-label="To review">
            <ListItem id="returns" href="/returns" leading={<Undo2 />} title="Returns" description="Waiting for a refund decision" trailing="7" />
            <ListItem id="reviews" href="/reviews" leading={<Star />} title="Reviews to answer" description="Older than two days" trailing="2" />
          </List>
        </CardContent>
      </Card>
    </DashboardLayout>
  )
}
```

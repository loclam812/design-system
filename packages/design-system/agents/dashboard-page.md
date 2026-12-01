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

const schedule = [
  { time: '08:30', patient: 'Ana Weber', type: 'Check-up', status: 'Checked in' },
  { time: '09:00', patient: 'Jonas Keller', type: 'Blood test', status: 'Booked' },
  { time: '09:30', patient: 'Mira Schulz', type: 'Follow-up', status: 'Booked' },
] as const

export default function DashboardPage() {
  return (
    <DashboardLayout
      header={<PageHeader title="Today" description="Monday, December 1" actions={<Button>New appointment</Button>} />}
      stats={
        <Card>
          <CardContent>
            <DescriptionList layout="stacked" columns={4}>
              <DescriptionItem label="Appointments" change="2 from last Monday" trend="up">14</DescriptionItem>
              <DescriptionItem label="Waiting now" action={<Button variant="link" asChild><a href="/queue">Open the queue</a></Button>}>3</DescriptionItem>
              <DescriptionItem label="No-shows this week" change="3 from last week" trend="up" tone="bad">5</DescriptionItem>
              <DescriptionItem label="Lab results to review" change="4 from yesterday" trend="down" tone="good">7</DescriptionItem>
            </DescriptionList>
          </CardContent>
        </Card>
      }
    >
      <Card>
        <CardHeader><CardTitle>Schedule</CardTitle></CardHeader>
        <CardContent>
          <Table aria-label="Today's schedule">
            <TableHeader>
              <TableRow>
                <TableHead>Time</TableHead>
                <TableHead>Patient</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {schedule.map((row) => (
                <TableRow key={row.time}>
                  <TableCell>{row.time}</TableCell>
                  <TableCell>{row.patient}</TableCell>
                  <TableCell>{row.type}</TableCell>
                  <TableCell><Badge variant={row.status === 'Checked in' ? 'primary' : 'neutral'}>{row.status}</Badge></TableCell>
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
            <DescriptionItem label="Lab results">7</DescriptionItem>
            <DescriptionItem label="Referrals">2</DescriptionItem>
          </DescriptionList>
        </CardContent>
      </Card>
    </DashboardLayout>
  )
}
```

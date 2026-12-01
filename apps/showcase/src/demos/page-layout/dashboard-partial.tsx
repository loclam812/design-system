import {
  Button, Card, CardContent, CardHeader, CardTitle, DashboardLayout, EmptyState, PageColumns, PageHeader, Spinner,
} from 'design-system'
import { CalendarDays } from 'lucide-react'
import { useState } from 'react'

export default function DashboardPartial() {
  const [retrying, setRetrying] = useState(false)
  const retry = () => {
    setRetrying(true)
    setTimeout(() => setRetrying(false), 1200)
  }
  return (
    <DashboardLayout header={<PageHeader headingLevel={3} title="Today" description="Sunday, December 7" />}>
      <PageColumns
        aside={
          <Card>
            <CardHeader><CardTitle headingLevel={4}>Lab results</CardTitle></CardHeader>
            <CardContent className="grid justify-items-start gap-3">
              <p role="status">{retrying ? <><Spinner /> Loading lab results</> : 'Could not load lab results. The lab service is not answering.'}</p>
              <Button variant="outline" size="sm" loading={retrying} onClick={retry}>Retry</Button>
            </CardContent>
          </Card>
        }
      >
        <Card>
          <CardHeader><CardTitle headingLevel={4}>Schedule</CardTitle></CardHeader>
          <CardContent>
            <EmptyState
              icon={<CalendarDays aria-hidden />}
              title="No appointments today"
              description="The practice is closed on Sundays."
              action={<Button variant="outline">Open the calendar</Button>}
            />
          </CardContent>
        </Card>
      </PageColumns>
    </DashboardLayout>
  )
}

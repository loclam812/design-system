import {
  BarChart,
  PageColumns,
  Sparkline,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  DashboardLayout,
  DescriptionItem,
  DescriptionList,
  PageHeader,
  Skeleton,
  StatePage,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from 'design-system'
import { CloudOff } from 'lucide-react'
import { useState } from 'react'
import { ClinicShell } from '../_shared/clinic-shell'
import { labResults, schedule, statusVariant } from './data'

const week = [
  { label: 'Mon', value: 14 },
  { label: 'Tue', value: 19 },
  { label: 'Wed', value: 11 },
  { label: 'Thu', value: 17 },
  { label: 'Fri', value: 9 },
]

const header = <PageHeader title="Today" description="Monday, December 1 · Praxis Mitte" actions={<Button>New appointment</Button>} />

function LabResults({ failed }: { failed: boolean }) {
  const [retrying, setRetrying] = useState(false)
  const retry = () => {
    setRetrying(true)
    setTimeout(() => setRetrying(false), 1500)
  }
  return (
    <Card>
      <CardHeader><CardTitle>Lab results to review</CardTitle></CardHeader>
      <CardContent>
        {failed ? (
          <div className="grid justify-items-start gap-3">
            <p role="status" className="text-small text-fg-muted">Could not load lab results. The lab service is not answering.</p>
            <Button variant="outline" size="sm" loading={retrying} onClick={retry}>Retry</Button>
          </div>
        ) : (
          <div className="grid gap-3">
            <DescriptionList>
              {labResults.map((r) => (
                <DescriptionItem key={r.patient} label={r.patient}>{r.test}</DescriptionItem>
              ))}
            </DescriptionList>
            <Button variant="link" asChild className="justify-self-start">
              <a href="#lab-results">Open the review queue</a>
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function Loading() {
  return (
    <DashboardLayout header={header} aria-busy="true">
      <span role="status" className="sr-only">Loading today</span>
      <Card>
        <CardContent>
          <DescriptionList layout="stacked" columns={4}>
            {[0, 1, 2, 3].map((i) => <DescriptionItem key={i} label={<Skeleton className="w-20" />}><Skeleton className="h-7 w-12" /></DescriptionItem>)}
          </DescriptionList>
        </CardContent>
      </Card>
      <Card><CardContent className="grid gap-3"><Skeleton /><Skeleton /><Skeleton className="w-5/6" /></CardContent></Card>
      <Card><CardContent className="grid gap-3"><Skeleton /><Skeleton className="w-3/4" /></CardContent></Card>
    </DashboardLayout>
  )
}

export function TodayExample({ state = 'ready' }: { state?: string }) {
  if (state === 'loading') return <ClinicShell active="today"><Loading /></ClinicShell>
  if (state === 'error') {
    return (
      <ClinicShell active="today">
        <StatePage
          icon={<CloudOff />}
          code="Reference 2C91-07AF"
          title="We couldn't load today"
          description="Your data is safe. Try again in a minute; if it keeps failing, give support the reference above."
          actions={<Button>Try again</Button>}
        />
      </ClinicShell>
    )
  }
  return (
    <ClinicShell active="today">
      <DashboardLayout
        header={header}
        stats={
          <Card>
            <CardContent>
              <DescriptionList layout="stacked" columns={4}>
                <DescriptionItem label="Appointments" change="2 from last Monday" trend="up" chart={<Sparkline label="Appointments, last five Mondays" values={[10, 12, 9, 11, schedule.length]} />}>{schedule.length}</DescriptionItem>
                <DescriptionItem label="Waiting now" action={<Button variant="link" asChild><a href="#queue">Open the queue</a></Button>}>2</DescriptionItem>
                <DescriptionItem label="No-shows this week" change="3 from last week" trend="up" tone="bad">5</DescriptionItem>
                <DescriptionItem label="Average wait" unit="min" change="4 min from last week" trend="down" tone="good">12</DescriptionItem>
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
                  <TableHead>Doctor</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {schedule.map((row) => (
                  <TableRow key={row.time}>
                    <TableCell>{row.time}</TableCell>
                    <TableCell>
                      <span className="font-medium">{row.patient}</span>
                      <span className="block text-caption text-fg-muted">{row.type}</span>
                    </TableCell>
                    <TableCell>{row.doctor}</TableCell>
                    <TableCell><Badge variant={statusVariant[row.status]}>{row.status}</Badge></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        <PageColumns
          aside={
            <Card>
              <CardHeader><CardTitle>Appointments this week</CardTitle></CardHeader>
              <CardContent><BarChart title="Appointments this week" data={week} labelHeading="Day" valueHeading="Appointments" /></CardContent>
            </Card>
          }
        >
          <LabResults failed={state === 'partial'} />
        </PageColumns>
      </DashboardLayout>
    </ClinicShell>
  )
}

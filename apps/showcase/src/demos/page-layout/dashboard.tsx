import {
  Button, Card, CardContent, CardHeader, CardTitle, DashboardLayout, DescriptionItem, DescriptionList, PageColumns,
  PageHeader,
} from 'design-system'

export default function Dashboard() {
  return (
    <DashboardLayout
      header={<PageHeader headingLevel={3} title="Today" description="Monday, December 1" actions={<Button>New appointment</Button>} />}
      stats={
        <Card>
          <CardContent>
            <DescriptionList layout="stacked" columns={4}>
              <DescriptionItem label="Appointments" change="2 from last Monday" trend="up">14</DescriptionItem>
              <DescriptionItem label="Waiting now" action={<Button variant="link" asChild><a href="#queue">Open the queue</a></Button>}>3</DescriptionItem>
              <DescriptionItem label="No-shows this week" change="3 from last week" trend="up" tone="bad">5</DescriptionItem>
              <DescriptionItem label="Lab results to review" change="4 from yesterday" trend="down" tone="good">7</DescriptionItem>
            </DescriptionList>
          </CardContent>
        </Card>
      }
    >
      <PageColumns
        aside={
          <Card>
            <CardHeader><CardTitle headingLevel={4}>To review</CardTitle></CardHeader>
            <CardContent>Seven lab results and two referrals.</CardContent>
          </Card>
        }
      >
        <Card>
          <CardHeader><CardTitle headingLevel={4}>Schedule</CardTitle></CardHeader>
          <CardContent>Fourteen appointments, the first at 08:30.</CardContent>
        </Card>
      </PageColumns>
    </DashboardLayout>
  )
}

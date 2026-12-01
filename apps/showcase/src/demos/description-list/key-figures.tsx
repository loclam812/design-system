import { Button, Card, CardContent, DescriptionItem, DescriptionList } from 'design-system'

export default function KeyFigures() {
  return (
    <div className="p-4">
      <Card className="w-full">
        <CardContent>
          <DescriptionList layout="stacked" columns={4}>
            <DescriptionItem label="Appointments" change="2 from last Monday" trend="up">14</DescriptionItem>
            <DescriptionItem label="Waiting now" action={<Button variant="link" asChild><a href="#queue">Open the queue</a></Button>}>3</DescriptionItem>
            <DescriptionItem label="No-shows this week" change="3 from last week" trend="up" tone="bad">5</DescriptionItem>
            <DescriptionItem label="Waiting time" unit="min" change="4 min from last week" trend="down" tone="good">12</DescriptionItem>
          </DescriptionList>
        </CardContent>
      </Card>
    </div>
  )
}

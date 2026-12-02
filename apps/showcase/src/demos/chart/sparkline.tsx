import { Card, CardContent, DescriptionItem, DescriptionList, Sparkline } from 'design-system'

export default function SparklineDemo() {
  return (
    <div className="p-4">
      <Card>
        <CardContent>
          <DescriptionList layout="stacked" columns={3}>
            <DescriptionItem label="Revenue" unit="EUR" change="12% from last week" trend="up" tone="good" chart={<Sparkline label="Revenue, last 14 days" values={[31, 35, 30, 37, 40, 23, 19, 34, 37, 39, 44, 25, 21, 43]} />}>4,280</DescriptionItem>
            <DescriptionItem label="Open tickets" change="4 from yesterday" trend="down" tone="good" chart={<Sparkline label="Open tickets, last 14 days" values={[18, 16, 17, 14, 15, 13, 12, 12, 11, 13, 10, 9, 11, 7]} />}>7</DescriptionItem>
            <DescriptionItem label="Refunds" change="3 from last week" trend="up" tone="bad" chart={<Sparkline label="Refunds, last 14 days" values={[1, 0, 2, 1, 0, 0, 1, 2, 1, 3, 2, 4, 3, 5]} />}>5</DescriptionItem>
          </DescriptionList>
        </CardContent>
      </Card>
    </div>
  )
}

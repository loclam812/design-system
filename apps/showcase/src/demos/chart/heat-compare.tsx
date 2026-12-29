import { Card, CardContent, CardHeader, CardTitle, HeatMap } from 'baseplate-ui'

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
const hours = ['8', '10', '12', '14', '16', '18']

export default function HeatCompare() {
  return (
    <div className="p-4">
      <Card>
        <CardHeader><CardTitle>Orders by weekday and hour</CardTitle></CardHeader>
        <CardContent>
          <HeatMap
            title="Orders by weekday and hour"
            rows={days}
            columns={hours}
            maps={[
              { name: 'This week', values: [[8, 21, 34, 26, 19, 7], [11, 25, 41, 30, 22, 9], [9, 28, 46, 33, 25, 12], [12, 30, 48, 35, 27, 10], [14, 33, 44, 29, 18, 6]] },
              { name: 'Last week', values: [[6, 15, 27, 22, 14, 4], [8, 19, 31, 24, 17, 6], [7, 20, 35, 28, 19, 8], [9, 22, 38, 27, 21, 7], [10, 24, 33, 21, 12, 3]] },
            ]}
            rowHeading="Day"
            columnHeading="Hour"
          />
        </CardContent>
      </Card>
    </div>
  )
}

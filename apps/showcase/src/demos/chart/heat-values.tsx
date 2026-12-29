import { Card, CardContent, CardHeader, CardTitle, HeatMap } from 'baseplate-ui'

export default function HeatValues() {
  return (
    <div className="p-4">
      <Card>
        <CardHeader><CardTitle>Bookings by room</CardTitle></CardHeader>
        <CardContent>
          <HeatMap
            title="Bookings by room"
            rows={['Room 1', 'Room 2', 'Room 3', 'Room 4']}
            columns={['Morning', 'Midday', 'Afternoon', 'Evening']}
            maps={[{ values: [[12, 18, 30, 6], [4, 9, 0, 2], [21, 26, null, 11], [15, 7, 24, 0]] }]}
            rowHeading="Room"
            columnHeading="Time of day"
            printValues
          />
        </CardContent>
      </Card>
    </div>
  )
}

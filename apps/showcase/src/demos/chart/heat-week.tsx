import { Card, CardContent, CardHeader, CardTitle, HeatMap } from 'baseplate-ui'

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const hours = ['8', '9', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19']
const appointments = [
  [0, 0, 3, 6, 9, 11, 8, 4, 2, 5, 3, 0],
  [0, 4, 7, 10, 14, 12, 9, 5, 6, 7, 2, 0],
  [2, 5, 8, 11, 12, 9, 6, 4, 6, 8, 4, 1],
  [1, 3, 9, 12, 13, 10, 7, 5, 7, 9, 5, 0],
  [3, 6, 10, 15, 11, 8, 6, 3, 4, 5, 2, 0],
  [0, 2, 5, 7, 6, 4, 1, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
]

export default function HeatWeek() {
  return (
    <div className="p-4">
      <Card>
        <CardHeader><CardTitle>Appointments by day and hour</CardTitle></CardHeader>
        <CardContent>
          <HeatMap title="Appointments by day and hour" rows={days} columns={hours} maps={[{ values: appointments }]} rowHeading="Day" columnHeading="Hour" />
        </CardContent>
      </Card>
    </div>
  )
}

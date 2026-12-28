import { Card, CardContent, Meter } from 'baseplate-ui'

export default function Values() {
  return (
    <Card className="w-56 sm:w-80">
      <CardContent className="grid gap-4">
        <Meter label="None booked" value={0} max={64} detail="0 of 64" />
        <Meter label="Almost none" value={1} max={300} detail="1 of 300" />
        <Meter label="Almost all" value={299} max={300} detail="299 of 300" />
        <Meter label="All booked" value={64} max={64} detail="64 of 64" />
        <Meter label="Just over" value={301} max={300} detail="301 of 300" />
        <Meter label="Overbooked" value={70} max={64} detail="70 of 64" />
        <Meter label="Holiday" value={0} max={0} reason="No slots today" />
      </CardContent>
    </Card>
  )
}

import { Card, CardContent, CardHeader, CardTitle, Meter } from 'baseplate-ui'

export default function Stacked() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader><CardTitle>Slots booked</CardTitle></CardHeader>
      <CardContent className="grid gap-4">
        <Meter label="Morning" value={29} max={64} detail="29 of 64" />
        <Meter label="Afternoon" value={37} max={64} detail="37 of 64" />
        <Meter label="Evening" value={null} reason="Not enough data" />
      </CardContent>
    </Card>
  )
}

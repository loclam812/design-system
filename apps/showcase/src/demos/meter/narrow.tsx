import { Card, CardContent, Meter } from 'baseplate-ui'

export default function Narrow() {
  return (
    <Card className="w-37.5">
      <CardContent className="grid gap-4">
        <Meter label="Slots booked" value={33} max={64} detail="33 of 64" />
        <Meter label="Zahlungserinnerung" value={64} max={64} detail="64 von 64 Terminen" lang="de" />
        <Meter label="Shipped on time" value={33} max={64} detail="33 of 64" verdict={{ tone: 'bad', text: 'Below target' }} />
        <Meter label="Evening" value={null} reason="Not enough data" />
      </CardContent>
    </Card>
  )
}

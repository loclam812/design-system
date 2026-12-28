import { Card, CardContent, CardHeader, CardTitle, Meter } from 'baseplate-ui'

export default function News() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader><CardTitle>Shipped on time</CardTitle></CardHeader>
      <CardContent className="grid gap-4">
        <Meter label="Standard" value={33} max={64} detail="33 of 64" verdict={{ tone: 'bad', text: 'Below target' }} />
        <Meter label="Priority" value={61} max={64} detail="61 of 64" verdict={{ tone: 'good', text: 'On target' }} />
        <Meter label="Express" value={1} max={2} reason="Only 2 orders" />
      </CardContent>
    </Card>
  )
}

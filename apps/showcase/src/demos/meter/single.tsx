import { Card, CardContent, CardHeader, CardTitle, Meter } from 'baseplate-ui'
import { useId } from 'react'

export default function Single() {
  const title = useId()
  return (
    <div className="grid w-full max-w-xs gap-4">
      <Card>
        <CardHeader><CardTitle id={title}>Storage used</CardTitle></CardHeader>
        <CardContent>
          <Meter aria-labelledby={title} value={7} max={10} detail="7 of 10 GB" />
        </CardContent>
      </Card>
      <Card>
        <CardContent className="grid gap-4">
          <Meter label="Rooms in use" value={33} max={64} detail="33 of 64" />
          <Meter label="Payment reminders sent before the due date" value={33} max={64} detail="33 of 64" />
        </CardContent>
      </Card>
    </div>
  )
}

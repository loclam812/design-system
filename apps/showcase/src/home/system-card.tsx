import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, DatePicker, Label, TimePicker, timeSlots, toast } from 'design-system'
import { CalendarCheck, Check } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'

const slots = timeSlots('09:00', '12:45', 15)

function daysFromNow(days: number) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return date
}

/** The same booking card, assembled from the library. */
export function SystemCard() {
  const dateId = useId()
  const timeId = useId()
  const [date, setDate] = useState<Date>(() => daysFromNow(2))
  const [time, setTime] = useState('10:30')
  const [phase, setPhase] = useState<'idle' | 'saving' | 'done'>('idle')
  const timers = useRef<number[]>([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  function submit() {
    setPhase('saving')
    timers.current.push(
      window.setTimeout(() => {
        setPhase('done')
        toast.success('Appointment booked', {
          description: `${date.toLocaleDateString('en', { weekday: 'long', day: 'numeric', month: 'long' })} at ${time}`,
        })
      }, 600),
      window.setTimeout(() => setPhase('idle'), 2400),
    )
  }

  return (
    <Card className="w-full max-w-sm shadow-lg">
      <CardHeader>
        <Badge variant="primary" className="w-fit">Design system</Badge>
        <CardTitle>Book a check-up</CardTitle>
        <CardDescription>Dr. Weber, 20 minutes.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="grid gap-1.5">
          <Label htmlFor={dateId}>Date</Label>
          <DatePicker id={dateId} value={date} onValueChange={(next) => next && setDate(next)} calendarProps={{ disabled: { before: new Date() } }} />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor={timeId}>Time</Label>
          <TimePicker id={timeId} slots={slots} disabledSlots={['09:15', '09:30', '10:45']} value={time} onValueChange={setTime} />
        </div>
        <Button onClick={phase === 'idle' ? submit : undefined} loading={phase === 'saving'}>
          {phase === 'done' ? <><Check aria-hidden className="motion-safe:animate-pop" />Booked</> : <>{phase === 'idle' && <CalendarCheck aria-hidden />}Confirm booking</>}
        </Button>
      </CardContent>
    </Card>
  )
}

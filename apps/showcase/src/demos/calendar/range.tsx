import { Calendar } from 'design-system'
import { useState } from 'react'

type DateRange = { from: Date | undefined; to?: Date | undefined }

export default function RangeCalendar() {
  const [selected, setSelected] = useState<DateRange | undefined>({ from: new Date(2026, 10, 14), to: new Date(2026, 10, 20) })
  return <Calendar mode="range" defaultMonth={new Date(2026, 10, 1)} selected={selected} onSelect={setSelected} />
}

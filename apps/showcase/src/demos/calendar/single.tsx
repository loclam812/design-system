import { Calendar } from 'design-system'
import { useState } from 'react'

export default function Single() {
  const [selected, setSelected] = useState<Date | undefined>(new Date(2026, 10, 20))
  return <Calendar mode="single" defaultMonth={new Date(2026, 10, 1)} selected={selected} onSelect={setSelected} />
}

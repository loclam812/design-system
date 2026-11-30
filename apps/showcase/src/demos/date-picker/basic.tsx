import { DatePicker } from 'design-system'
import { useState } from 'react'

export default function Basic() {
  const [value, setValue] = useState<Date | undefined>()
  return <div className="w-72"><DatePicker aria-label="Appointment date" value={value} onValueChange={setValue} /></div>
}

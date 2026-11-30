import { TimePicker, timeSlots } from 'design-system'
import { useState } from 'react'

const slots = timeSlots('09:00', '12:45', 15)

export default function Slots() {
  const [value, setValue] = useState<string | undefined>()
  return (
    <div className="w-72">
      <TimePicker
        slots={slots}
        disabledSlots={['09:15', '09:30', '10:45']}
        aria-label="Appointment time"
        value={value}
        onValueChange={setValue}
      />
    </div>
  )
}

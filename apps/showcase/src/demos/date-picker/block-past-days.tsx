import { DatePicker } from 'design-system'
import { useState } from 'react'

export default function BlockPastDays() {
  const [value, setValue] = useState<Date | undefined>()
  return (
    <div className="w-72">
      <DatePicker
        aria-label="Appointment date"
        value={value}
        onValueChange={setValue}
        calendarProps={{ defaultMonth: new Date(2026, 10, 1), disabled: { before: new Date(2026, 10, 20) } }}
      />
    </div>
  )
}

import { DatePicker } from 'design-system'
import { useState } from 'react'

export default function DateOfBirth() {
  const [value, setValue] = useState<Date | undefined>()
  return (
    <div className="w-72">
      <DatePicker
        aria-label="Date of birth"
        placeholder="Pick a date of birth"
        value={value}
        onValueChange={setValue}
        calendarProps={{ captionLayout: 'dropdown', startMonth: new Date(1920, 0), endMonth: new Date(2026, 10), defaultMonth: new Date(1990, 0) }}
      />
    </div>
  )
}

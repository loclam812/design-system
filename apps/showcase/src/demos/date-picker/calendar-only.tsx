import { DatePicker, Field, FieldControl, FieldLabel, FieldMessage } from 'baseplate-ui'
import { useState } from 'react'

export default function CalendarOnly() {
  const [value, setValue] = useState<Date | undefined>()
  return (
    <div className="w-72">
      <Field help="Vaccinations are given on weekdays.">
        <FieldLabel>Next free vaccination day</FieldLabel>
        <FieldControl>
          <DatePicker
            typed={false}
            value={value}
            onValueChange={setValue}
            locale="en-GB"
            calendarProps={{ defaultMonth: new Date(2027, 0, 1), disabled: [{ before: new Date(2027, 0, 4) }, { dayOfWeek: [0, 6] }] }}
          />
        </FieldControl>
        <FieldMessage />
      </Field>
    </div>
  )
}

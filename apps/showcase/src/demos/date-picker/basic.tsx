import { DatePicker, Field, FieldControl, FieldLabel, FieldMessage } from 'baseplate-ui'
import { useState } from 'react'

export default function Basic() {
  const [value, setValue] = useState<Date | null>(null)
  return (
    <div className="w-72">
      <Field help="Day/Month/Year, e.g. 18/03/2027">
        <FieldLabel>Appointment date</FieldLabel>
        <FieldControl>
          <DatePicker value={value} onValueChange={setValue} locale="en-GB" />
        </FieldControl>
        <FieldMessage />
      </Field>
    </div>
  )
}

import { DatePicker, Field, FieldControl, FieldLabel, FieldMessage } from 'design-system'
import { useState } from 'react'

export default function InField() {
  const [value, setValue] = useState<Date | undefined>()
  return (
    <div className="w-72">
      <Field help="We send the reminder the day before." required>
        <FieldLabel>Appointment date</FieldLabel>
        <FieldControl><DatePicker value={value} onValueChange={setValue} /></FieldControl>
        <FieldMessage />
      </Field>
    </div>
  )
}

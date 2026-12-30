import { Field, FieldControl, FieldLabel, FieldMessage, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from 'baseplate-ui'
import { useState } from 'react'

export default function Optional() {
  const [doctor, setDoctor] = useState('nguyen')
  return (
    <Field help="Optional. Without one, the first free doctor sees you." className="w-72">
      <FieldLabel>Preferred doctor</FieldLabel>
      <Select value={doctor} onValueChange={setDoctor}>
        <FieldControl>
          <SelectTrigger onClear={() => setDoctor('')}>
            <SelectValue placeholder="No preference" />
          </SelectTrigger>
        </FieldControl>
        <SelectContent>
          <SelectItem value="becker">Dr. Lukas Becker</SelectItem>
          <SelectItem value="nguyen">Dr. Linh Nguyen</SelectItem>
          <SelectItem value="tran">Dr. Minh Tran</SelectItem>
        </SelectContent>
      </Select>
      <FieldMessage />
    </Field>
  )
}

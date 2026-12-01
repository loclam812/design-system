import { Field, FieldControl, FieldLabel, FieldMessage, MultiSelect } from 'design-system'
import { useState } from 'react'

const regions = ['Bavaria', 'Berlin', 'Hamburg', 'Hesse', 'Saxony', 'Saxony-Anhalt', 'Thuringia', 'Bremen'].map((name) => ({ value: name.toLowerCase(), label: name }))

export default function Maximum() {
  const [value, setValue] = useState(['bavaria', 'berlin'])
  return (
    <Field help="A shipping rule covers up to 3 regions." className="w-80">
      <FieldLabel>Regions</FieldLabel>
      <FieldControl>
        <MultiSelect options={regions} value={value} onValueChange={setValue} max={3} placeholder="Choose regions" />
      </FieldControl>
      <FieldMessage />
    </Field>
  )
}

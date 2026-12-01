import { Field, FieldControl, FieldLabel, FieldMessage, MultiSelect } from 'design-system'
import { useState } from 'react'

const known = ['summer-sale', 'new-in', 'bestseller'].map((tag) => ({ value: tag, label: tag }))

export default function Tags() {
  const [value, setValue] = useState(['new-in'])
  return (
    <Field help="Pick a tag or type a new one." className="w-80">
      <FieldLabel>Tags</FieldLabel>
      <FieldControl>
        <MultiSelect options={known} value={value} onValueChange={setValue} creatable placeholder="Add tags" />
      </FieldControl>
      <FieldMessage />
    </Field>
  )
}

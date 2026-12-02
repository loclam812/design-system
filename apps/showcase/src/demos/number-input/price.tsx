import { Field, FieldControl, FieldLabel, FieldMessage, NumberInput } from 'design-system'
import { useState } from 'react'

export default function Price() {
  const [price, setPrice] = useState<number | null>(1234.5)
  return (
    <div className="grid w-72 gap-4">
      <Field help="Type 1234,5: German format, shown as 1.234,50 when you leave the field.">
        <FieldLabel>Preis (EUR)</FieldLabel>
        <FieldControl>
          <NumberInput locale="de-DE" decimals={2} min={0} unit="EUR" value={price} onValueChange={setPrice} />
        </FieldControl>
        <FieldMessage />
      </Field>
      <Field help="Whole numbers open the numeric keypad.">
        <FieldLabel>Stock (pieces)</FieldLabel>
        <FieldControl>
          <NumberInput decimals={0} min={0} unit="pcs" defaultValue={24} />
        </FieldControl>
        <FieldMessage />
      </Field>
    </div>
  )
}

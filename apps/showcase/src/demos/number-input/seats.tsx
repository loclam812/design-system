import { Field, FieldControl, FieldLabel, FieldMessage, NumberInput } from 'design-system'

export default function Seats() {
  return (
    <Field help="From 1 to 50. ↑ ↓ step by one, Shift by ten." className="w-56">
      <FieldLabel>Seats</FieldLabel>
      <FieldControl>
        <NumberInput decimals={0} min={1} max={50} defaultValue={49} stepper />
      </FieldControl>
      <FieldMessage />
    </Field>
  )
}

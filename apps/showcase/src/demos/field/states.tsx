import { Field, FieldControl, FieldGroup, FieldLabel, FieldMessage, Input, Textarea } from 'design-system'

export default function States() {
  return (
    <FieldGroup>
      <Field help="As shown on the ID document." required>
        <FieldLabel>Patient name</FieldLabel>
        <FieldControl><Input placeholder="e.g. Anna Weber" /></FieldControl>
        <FieldMessage />
      </Field>
      <Field help="We send the confirmation here.">
        <FieldLabel>Email</FieldLabel>
        <FieldControl><Input type="email" defaultValue="anna.weber@example.com" /></FieldControl>
        <FieldMessage />
      </Field>
      <Field error="Must be 10 characters.">
        <FieldLabel>Insurance number</FieldLabel>
        <FieldControl><Input defaultValue="A12-3456" /></FieldControl>
        <FieldMessage />
      </Field>
      <Field disabled help="Locked after confirmation.">
        <FieldLabel>Location</FieldLabel>
        <FieldControl><Input defaultValue="Berlin Mitte" /></FieldControl>
        <FieldMessage />
      </Field>
      <Field className="col-span-full">
        <FieldLabel>Notes for the doctor</FieldLabel>
        <FieldControl><Textarea placeholder="Symptoms, current medication…" /></FieldControl>
        <FieldMessage />
      </Field>
    </FieldGroup>
  )
}

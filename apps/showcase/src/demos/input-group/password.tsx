import { Field, FieldControl, FieldLabel, FieldMessage, Input, InputGroup, InputGroupPasswordToggle } from 'design-system'

export default function Password() {
  return (
    <form className="w-72" onSubmit={(event) => event.preventDefault()}>
      <Field help="At least 8 characters.">
        <FieldLabel>Password</FieldLabel>
        <InputGroup>
          <FieldControl><Input type="password" autoComplete="new-password" /></FieldControl>
          <InputGroupPasswordToggle />
        </InputGroup>
        <FieldMessage />
      </Field>
    </form>
  )
}

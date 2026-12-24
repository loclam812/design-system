import { Field, FieldControl, FieldLabel, FieldMessage, Input, InputGroup, InputGroupPasswordToggle } from 'baseplate-ui'

export default function Password() {
  return (
    <form className="grid w-72 gap-4" onSubmit={(event) => event.preventDefault()}>
      <Field help="At least 8 characters.">
        <FieldLabel>Password</FieldLabel>
        <InputGroup>
          <FieldControl><Input type="password" autoComplete="new-password" /></FieldControl>
          <InputGroupPasswordToggle />
        </InputGroup>
        <FieldMessage />
      </Field>
      <Field help="Managed by your organisation." disabled>
        <FieldLabel>Single sign-on password</FieldLabel>
        <InputGroup>
          <FieldControl><Input type="password" defaultValue="managed" /></FieldControl>
          <InputGroupPasswordToggle />
        </InputGroup>
      </Field>
    </form>
  )
}

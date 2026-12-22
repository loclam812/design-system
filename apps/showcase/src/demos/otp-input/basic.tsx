import { Field, FieldControl, FieldLabel, FieldMessage, OtpInput } from 'baseplate-ui'

export default function Basic() {
  return (
    <Field help="We sent a 6-digit code to your email.">
      <FieldLabel>Confirmation code</FieldLabel>
      <FieldControl>
        <OtpInput />
      </FieldControl>
      <FieldMessage />
    </Field>
  )
}

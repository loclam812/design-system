import { Button, dateProblem, DatePicker, Field, FieldControl, FieldLabel, FieldMessage } from 'baseplate-ui'
import { type FormEvent, useState } from 'react'

export default function Basic() {
  const [value, setValue] = useState<Date | null>(null)
  const [submitted, setSubmitted] = useState(false)
  const error = submitted && dateProblem(value) ? 'Enter a date like 18/03/2027.' : undefined

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
    if (dateProblem(value)) event.currentTarget.querySelector('input')?.focus()
  }

  return (
    <form noValidate onSubmit={submit} className="grid w-72 justify-items-start gap-3">
      <Field error={error} help="Day/Month/Year, e.g. 18/03/2027" className="w-full">
        <FieldLabel>Appointment date</FieldLabel>
        <FieldControl>
          <DatePicker value={value} onValueChange={setValue} locale="en-GB" />
        </FieldControl>
        <FieldMessage />
      </Field>
      <Button type="submit">Save</Button>
    </form>
  )
}

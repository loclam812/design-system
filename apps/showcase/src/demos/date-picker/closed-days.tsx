import { Button, dateProblem, DatePicker, Field, FieldControl, FieldLabel, FieldMessage } from 'baseplate-ui'
import { type FormEvent, useState } from 'react'

const earliest = new Date(2026, 10, 2)
const weekend = { dayOfWeek: [0, 6] }

// The calendar closes these days; a typed one still arrives, so the form checks it against the same limits.
function dateError(date: Date | null) {
  if (!date) return 'Enter the delivery date.'
  switch (dateProblem(date, { min: earliest, disabled: weekend })) {
    case 'invalid':
      return 'Enter a date like 20/11/2026.'
    case 'min':
      return 'Choose a date from 02/11/2026.'
    case 'disabled':
      return 'Choose a day from Monday to Friday.'
  }
}

export default function ClosedDays() {
  const [value, setValue] = useState<Date | null>(null)
  const [submitted, setSubmitted] = useState(false)
  const error = submitted ? dateError(value) : undefined

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
    if (dateError(value)) event.currentTarget.querySelector('input')?.focus()
  }

  return (
    <form noValidate onSubmit={submit} className="grid w-72 justify-items-start gap-3">
      <Field required error={error} help="Monday to Friday. Day/Month/Year, e.g. 20/11/2026" className="w-full">
        <FieldLabel>Delivery date</FieldLabel>
        <FieldControl>
          <DatePicker
            value={value}
            onValueChange={setValue}
            locale="en-GB"
            min={earliest}
            calendarProps={{ defaultMonth: earliest, disabled: weekend }}
          />
        </FieldControl>
        <FieldMessage />
      </Field>
      <Button type="submit">Order</Button>
    </form>
  )
}

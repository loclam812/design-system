import { Button, DatePicker, Field, FieldControl, FieldLabel, FieldMessage } from 'baseplate-ui'
import { type FormEvent, useState } from 'react'

const earliest = new Date(2026, 10, 20)

// `min` closes the days in the calendar; a typed day still arrives, so the form checks it.
function dateError(date: Date | null) {
  if (!date) return 'Enter the appointment date.'
  if (Number.isNaN(date.getTime())) return 'Enter a date like 24/11/2026.'
  if (date < earliest) return 'Choose a date from 20/11/2026.'
}

export default function BlockPastDays() {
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
      <Field required error={error} help="From 20/11/2026. Day/Month/Year, e.g. 24/11/2026" className="w-full">
        <FieldLabel>Appointment date</FieldLabel>
        <FieldControl>
          <DatePicker
            value={value}
            onValueChange={setValue}
            locale="en-GB"
            min={earliest}
            calendarProps={{ defaultMonth: new Date(2026, 10, 1) }}
          />
        </FieldControl>
        <FieldMessage />
      </Field>
      <Button type="submit">Book</Button>
    </form>
  )
}

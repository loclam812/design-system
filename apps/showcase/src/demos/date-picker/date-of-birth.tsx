import { Button, dateProblem, DatePicker, Field, FieldControl, FieldLabel, FieldMessage } from 'baseplate-ui'
import { type FormEvent, useState } from 'react'

const earliest = new Date(1900, 0, 1)

// `min` and `max` close the days in the calendar; a typed day still arrives, so the form checks it.
function dateError(date: Date | null) {
  if (!date) return 'Enter the date of birth.'
  const problem = dateProblem(date, { min: earliest, max: new Date() })
  if (problem === 'invalid') return 'Enter a date like 24/12/1984.'
  if (problem === 'min') return 'Choose a date from 01/01/1900.'
  if (problem) return 'The date of birth cannot be in the future.'
}

export default function DateOfBirth() {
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
      <Field required error={error} help="Day/Month/Year, e.g. 24/12/1984" className="w-full">
        <FieldLabel>Date of birth</FieldLabel>
        <FieldControl>
          <DatePicker
            value={value}
            onValueChange={setValue}
            locale="en-GB"
            min={earliest}
            max={new Date()}
            calendarProps={{ captionLayout: 'dropdown', defaultMonth: new Date(1990, 0) }}
          />
        </FieldControl>
        <FieldMessage />
      </Field>
      <Button type="submit">Save</Button>
    </form>
  )
}

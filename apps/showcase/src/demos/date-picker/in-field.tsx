import { Button, dateProblem, DatePicker, Field, FieldControl, FieldLabel, FieldMessage } from 'baseplate-ui'
import { type FormEvent, useState } from 'react'

const earliest = new Date(2027, 0, 4)
const latest = new Date(2027, 11, 31)

function dateError(date: Date | null) {
  if (!date) return 'Enter the follow-up date.'
  const problem = dateProblem(date, { min: earliest, max: latest })
  if (problem === 'invalid') return 'Enter a date like 18/03/2027.'
  if (problem) return 'Choose a date from 04/01/2027 to 31/12/2027.'
}

export default function InField() {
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
      <Field required error={error} help="Day/Month/Year, e.g. 18/03/2027" className="w-full">
        <FieldLabel>Follow-up date</FieldLabel>
        <FieldControl>
          <DatePicker
            value={value}
            onValueChange={setValue}
            locale="en-GB"
            min={earliest}
            max={latest}
            calendarProps={{ defaultMonth: earliest }}
          />
        </FieldControl>
        <FieldMessage />
      </Field>
      <Button type="submit">Book follow-up</Button>
    </form>
  )
}

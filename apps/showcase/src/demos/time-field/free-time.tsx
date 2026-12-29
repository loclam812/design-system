import { Button, Field, FieldControl, FieldLabel, FieldMessage, isTime, TimeField } from 'baseplate-ui'
import { type FormEvent, useState } from 'react'

const timeError = (time: string | null) => (isTime(time) ? undefined : 'Enter a time like 07:45.')

export default function FreeTime() {
  const [time, setTime] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)
  const error = submitted ? timeError(time) : undefined

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
    if (timeError(time)) event.currentTarget.querySelector('input')?.focus()
  }

  return (
    <form noValidate onSubmit={submit} className="grid w-72 justify-items-start gap-3">
      <Field required error={error} help="24-hour, e.g. 07:45" className="w-full">
        <FieldLabel>Reminder time</FieldLabel>
        <FieldControl>
          <TimeField
            value={time}
            onValueChange={setTime}
          />
        </FieldControl>
        <FieldMessage />
      </Field>
      <Button type="submit">Save reminder</Button>
    </form>
  )
}

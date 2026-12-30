import { Button, Field, FieldControl, FieldLabel, FieldMessage, isTime, TimeField } from 'baseplate-ui'
import { type FormEvent, useState } from 'react'

const limits = { step: 15, min: '06:00', max: '22:00' }

interface Hours {
  from: string | null
  to: string | null
}

function timeError(time: string | null, example: string) {
  if (!isTime(time)) return `Enter a time like ${example}.`
  if (time < limits.min || time > limits.max) return `Choose a time from ${limits.min} to ${limits.max}.`
}

function check({ from, to }: Hours) {
  const fromError = timeError(from, '08:00')
  const toError = timeError(to, '18:00') ?? (!fromError && to! <= from! ? `Choose a time after ${from}.` : undefined)
  return { from: fromError, to: toError }
}

export default function OpeningHours() {
  const [hours, setHours] = useState<Hours>({ from: '08:00', to: '18:00' })
  const [submitted, setSubmitted] = useState(false)
  const errors: { from?: string; to?: string } = submitted ? check(hours) : {}

  const change = (patch: Partial<Hours>) => setHours((current) => ({ ...current, ...patch }))

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const found = check(hours)
    setSubmitted(true)
    const invalid = found.from ? 0 : found.to ? 1 : undefined
    if (invalid !== undefined) event.currentTarget.querySelectorAll<HTMLElement>('[role=spinbutton]')[invalid]?.focus()
  }

  return (
    <form noValidate onSubmit={submit} className="grid w-72 grid-cols-2 items-start gap-3">
      <Field required error={errors.from} help="24-hour, e.g. 08:00">
        <FieldLabel>From</FieldLabel>
        <FieldControl>
          <TimeField {...limits} value={hours.from} onValueChange={(from) => change({ from })} />
        </FieldControl>
        <FieldMessage />
      </Field>
      <Field required error={errors.to} help="24-hour, e.g. 18:00">
        <FieldLabel>To</FieldLabel>
        <FieldControl>
          <TimeField {...limits} value={hours.to} onValueChange={(to) => change({ to })} />
        </FieldControl>
        <FieldMessage />
      </Field>
      <Button type="submit" className="justify-self-start">Save hours</Button>
    </form>
  )
}

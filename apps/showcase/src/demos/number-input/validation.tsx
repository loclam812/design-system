import { Button, Field, FieldControl, FieldLabel, FieldMessage, NumberInput } from 'design-system'
import { type FormEvent, useState } from 'react'

const daysError = (days: number | null) =>
  days === null ? 'Enter a number of days.' : Number.isInteger(days) && days >= 1 && days <= 365 ? undefined : 'Enter 1 to 365.'

export default function Validation() {
  const [days, setDays] = useState<number | null>(400)
  const [error, setError] = useState<string>()

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const next = daysError(days)
    setError(next)
    if (next) event.currentTarget.querySelector<HTMLElement>('[role=spinbutton]')?.focus()
  }

  return (
    <form noValidate onSubmit={submit} className="grid w-72 justify-items-start gap-3">
      <Field required error={error} className="w-full">
        <FieldLabel>Book up to (days)</FieldLabel>
        <FieldControl>
          <NumberInput decimals={0} min={1} max={365} unit="days" value={days} onValueChange={(next) => {
            setDays(next)
            if (error) setError(daysError(next))
          }} />
        </FieldControl>
        <FieldMessage />
      </Field>
      <Button type="submit">Save</Button>
    </form>
  )
}

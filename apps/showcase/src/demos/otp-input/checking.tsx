import { Button, Field, FieldControl, FieldLabel, FieldMessage, OtpInput } from 'design-system'
import { useState } from 'react'

export default function Checking() {
  const [checking, setChecking] = useState(false)
  const [done, setDone] = useState(false)
  return (
    <div className="grid justify-items-start gap-3">
      <Field success={done ? 'Code confirmed.' : undefined}>
        <FieldLabel>Confirmation code</FieldLabel>
        <FieldControl>
          <OtpInput
            length={6}
            loading={checking}
            onComplete={() => {
              setChecking(true)
              setTimeout(() => {
                setChecking(false)
                setDone(true)
              }, 1200)
            }}
          />
        </FieldControl>
        <FieldMessage />
      </Field>
      <Button variant="link" onClick={() => setDone(false)}>Type the six digits to see it check</Button>
    </div>
  )
}

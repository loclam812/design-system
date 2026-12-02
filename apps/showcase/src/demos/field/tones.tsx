import { Field, FieldControl, FieldGroup, FieldLabel, FieldMessage, Input } from 'design-system'
import { useEffect, useState } from 'react'

const taken = ['acme', 'studio', 'team']

export default function Tones() {
  const [address, setAddress] = useState('northwind')
  const [checking, setChecking] = useState(false)

  useEffect(() => {
    setChecking(true)
    const timer = setTimeout(() => setChecking(false), 900)
    return () => clearTimeout(timer)
  }, [address])

  const free = !taken.includes(address.trim().toLowerCase())

  return (
    <FieldGroup>
      <Field warning="This address bounced last month. Check it before you send.">
        <FieldLabel>Billing email</FieldLabel>
        <FieldControl><Input type="email" defaultValue="accounts@northwind.example" /></FieldControl>
        <FieldMessage />
      </Field>
      <Field
        help="Letters and numbers. Try acme to see it taken."
        validating={checking}
        success={!checking && address !== '' && free ? 'This address is free.' : undefined}
        error={!checking && !free ? 'This address is taken.' : undefined}
      >
        <FieldLabel>Workspace address</FieldLabel>
        <FieldControl><Input value={address} onChange={(event) => setAddress(event.target.value)} /></FieldControl>
        <FieldMessage />
      </Field>
    </FieldGroup>
  )
}

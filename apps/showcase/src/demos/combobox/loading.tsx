import { Combobox, Field, FieldControl, FieldLabel, FieldMessage } from 'design-system'
import { useEffect, useState } from 'react'

const owners = ['Ana Weber', 'Jonas Keller', 'Lena Hahn', 'Sara Lind'].map((name) => ({ value: name, label: name }))

export default function Loading() {
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1800)
    return () => clearTimeout(timer)
  }, [])
  return (
    <Field help={loading ? 'Loading the team…' : 'Pick who owns the account.'} className="w-72">
      <FieldLabel>Owner</FieldLabel>
      <FieldControl>
        <Combobox options={loading ? [] : owners} loading={loading} placeholder="Choose an owner" />
      </FieldControl>
      <FieldMessage />
    </Field>
  )
}

import {
  Field,
  FieldControl,
  FieldGroup,
  FieldLabel,
  FieldMessage,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupClear,
  InputGroupIcon,
  Textarea,
} from 'design-system'
import { Search } from 'lucide-react'
import { useState } from 'react'

const LIMIT = 200

export default function Variants() {
  const [search, setSearch] = useState('Weber')
  const [reason, setReason] = useState('Recurring headaches for two weeks')
  return (
    <FieldGroup>
      <Field>
        <FieldLabel>Search patients</FieldLabel>
        <InputGroup>
          <InputGroupIcon><Search /></InputGroupIcon>
          <FieldControl><Input value={search} onChange={(e) => setSearch(e.target.value)} autoComplete="off" /></FieldControl>
          <InputGroupClear aria-label="Clear search" value={search} onClear={() => setSearch('')} />
        </InputGroup>
        <FieldMessage />
      </Field>
      <Field>
        <FieldLabel>Weight (kg)</FieldLabel>
        <InputGroup>
          <FieldControl><Input inputMode="decimal" defaultValue="68.5" /></FieldControl>
          <InputGroupAddon>kg</InputGroupAddon>
        </InputGroup>
        <FieldMessage />
      </Field>
      <Field className="col-span-full" help={`${reason.length} / ${LIMIT}`}>
        <FieldLabel>Reason for visit</FieldLabel>
        <FieldControl><Textarea maxLength={LIMIT} value={reason} onChange={(e) => setReason(e.target.value)} /></FieldControl>
        <FieldMessage />
      </Field>
    </FieldGroup>
  )
}

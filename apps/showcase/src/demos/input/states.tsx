import { Input } from 'design-system'

export default function States() {
  return (
    <div className="grid w-72 gap-3">
      <Input aria-label="Patient name" placeholder="e.g. Anna Weber" />
      <Input aria-label="Insurance number" defaultValue="A12-3456" aria-invalid />
      <Input aria-label="Patient ID" defaultValue="P-10482" readOnly />
      <Input aria-label="Location" defaultValue="Berlin Mitte" disabled />
    </div>
  )
}

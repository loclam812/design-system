import { Checkbox } from 'design-system'

export default function States() {
  return (
    <div className="grid gap-3">
      <Checkbox label="Off" />
      <Checkbox label="On" defaultChecked />
      <Checkbox label="Indeterminate" checked="indeterminate" />
      <Checkbox label="Disabled" disabled />
      <Checkbox label="Invalid" aria-invalid />
    </div>
  )
}

import { Input, Label } from 'design-system'

export default function Required() {
  return (
    <div className="grid w-72 gap-1.5">
      <Label htmlFor="label-demo-name" required>Patient name</Label>
      <Input id="label-demo-name" required placeholder="e.g. Anna Weber" />
    </div>
  )
}

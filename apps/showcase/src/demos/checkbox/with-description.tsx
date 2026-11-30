import { Checkbox } from 'design-system'

export default function WithDescription() {
  return (
    <div className="grid gap-3">
      <Checkbox label="Email reminders" description="Sent the day before each appointment." defaultChecked />
      <Checkbox label="Share records with the referring doctor" description="You can withdraw consent at any time." />
      <Checkbox label="Newsletter" disabled />
    </div>
  )
}

# Settings page

Use when people tune preferences that take effect as soon as they change.

- Apply each change on toggle and confirm with a toast; never add a Save button.
- Group related rows into FormSections with a title and description.
- Build each row with SettingRow: a title, a one-line description and one control wrapped in FieldControl.
- Keep destructive or irreversible actions off the settings page.

`settings-page.tsx`:

```tsx
import {
  FieldControl, FormSection, Page, PageHeader, SegmentedControl, SegmentedControlItem, SettingRow, Switch, toast,
} from 'design-system'

const saved = () => toast.success('Saved')

export default function SettingsPage() {
  return (
    <Page>
      <PageHeader title="Settings" description="Changes are saved as you make them." />
      <div className="grid max-w-3xl gap-8">
        <FormSection title="Notifications" description="What the practice emails and when.">
          <SettingRow title="Appointment reminders" description="Email patients a reminder the day before.">
            <FieldControl><Switch defaultChecked onCheckedChange={saved} /></FieldControl>
          </SettingRow>
          <SettingRow title="Daily summary" description="Email the schedule to staff at 07:00 each morning.">
            <FieldControl><Switch onCheckedChange={saved} /></FieldControl>
          </SettingRow>
        </FormSection>
        <FormSection title="Scheduling" description="How the calendar offers time slots.">
          <SettingRow title="Slot length" description="The default length of a new appointment.">
            <FieldControl>
              <SegmentedControl defaultValue="15" onValueChange={saved}>
                <SegmentedControlItem value="10">10 min</SegmentedControlItem>
                <SegmentedControlItem value="15">15 min</SegmentedControlItem>
                <SegmentedControlItem value="30">30 min</SegmentedControlItem>
              </SegmentedControl>
            </FieldControl>
          </SettingRow>
        </FormSection>
      </div>
    </Page>
  )
}
```

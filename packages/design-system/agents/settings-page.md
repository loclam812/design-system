# Settings page

Use when people tune preferences that take effect as soon as they change.

- Build the page on SettingsLayout with FormSections as children; it has no form and no Save button.
- Apply each change on toggle and confirm with a toast; when a save fails, put the control back and show the reason in a toast.
- Up to four groups stay on one page; from five, use Tabs with FormSections in each tab and keep the tab in the URL.
- Build each row with SettingRow: a title, a one-line description and one control wrapped in FieldControl.
- Keep destructive or irreversible actions off the settings page.

`settings-page.tsx`:

```tsx
import {
  FieldControl, FormSection, PageHeader, SegmentedControl, SegmentedControlItem, SettingRow, SettingsLayout, Switch,
  toast,
} from 'design-system'

const saved = () => toast.success('Saved')

export default function SettingsPage() {
  return (
    <SettingsLayout header={<PageHeader title="Settings" description="Changes are saved as you make them." />}>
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
    </SettingsLayout>
  )
}
```

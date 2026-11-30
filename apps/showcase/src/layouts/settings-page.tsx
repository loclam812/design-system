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

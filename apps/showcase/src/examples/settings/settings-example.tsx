import {
  ContextualHelp,
  FieldControl,
  FormSection,
  PageHeader,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SegmentedControl,
  SegmentedControlItem,
  SettingRow,
  SettingsLayout,
  Switch,
  ToggleGroup,
  ToggleGroupItem,
  toast,
} from 'design-system'
import { ClinicShell } from '../_shared/clinic-shell'

const saved = () => toast.success('Saved')

function Notifications() {
  return (
    <>
      <SettingRow title="Appointment reminders" description="Email patients a reminder the day before.">
        <FieldControl><Switch defaultChecked onCheckedChange={saved} /></FieldControl>
      </SettingRow>
      <SettingRow title="Daily summary" description="Email the schedule to staff at 07:00 each morning.">
        <FieldControl><Switch onCheckedChange={saved} /></FieldControl>
      </SettingRow>
      <SettingRow title="Cancellation alerts" description="Tell reception when a patient cancels within 24 hours.">
        <FieldControl><Switch defaultChecked onCheckedChange={saved} /></FieldControl>
      </SettingRow>
      <SettingRow title="Reminder channel" description="Where patient reminders are sent.">
        <Select defaultValue="email" onValueChange={saved}>
          <FieldControl>
            <SelectTrigger className="w-full @xl:w-50">
              <SelectValue />
            </SelectTrigger>
          </FieldControl>
          <SelectContent>
            <SelectItem value="email">Email</SelectItem>
            <SelectItem value="sms">SMS</SelectItem>
          </SelectContent>
        </Select>
      </SettingRow>
    </>
  )
}

function Scheduling() {
  return (
    <>
      <SettingRow title="Slot length" description="The default length of a new appointment.">
        <FieldControl>
          <SegmentedControl defaultValue="15" onValueChange={saved}>
            <SegmentedControlItem value="10">10 min</SegmentedControlItem>
            <SegmentedControlItem value="15">15 min</SegmentedControlItem>
            <SegmentedControlItem value="30">30 min</SegmentedControlItem>
          </SegmentedControl>
        </FieldControl>
      </SettingRow>
      <SettingRow title="Opening days" description="Patients can only book on these days.">
        <FieldControl>
          <ToggleGroup defaultValue={['mon', 'tue', 'wed', 'thu', 'fri']} onValueChange={saved}>
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
              <ToggleGroupItem key={day} value={day.toLowerCase()}>
                {day}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </FieldControl>
      </SettingRow>
      <SettingRow
        title="Online booking"
        description="Let patients book from the clinic website."
        contextualHelp={
          <ContextualHelp label="Online booking" title="Online booking">
            Patients see your free slots and book one; reception gets each booking in the schedule.
          </ContextualHelp>
        }
      >
        <FieldControl><Switch defaultChecked onCheckedChange={saved} /></FieldControl>
      </SettingRow>
    </>
  )
}

export function SettingsExample() {
  return (
    <ClinicShell active="settings">
      <SettingsLayout header={<PageHeader title="Settings" description="Praxis Mitte · Berlin. Changes are saved as you make them." />}>
        <FormSection title="Notifications" description="What the practice emails and when.">
          <Notifications />
        </FormSection>
        <FormSection title="Scheduling" description="How the calendar offers time slots.">
          <Scheduling />
        </FormSection>
      </SettingsLayout>
    </ClinicShell>
  )
}

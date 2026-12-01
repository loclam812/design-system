import {
  FieldControl, FormSection, SegmentedControl, SegmentedControlItem, Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
  SettingRow, Switch,
} from 'design-system'

export default function Notifications() {
  return (
    <div className="p-4">
      <FormSection title="Notifications" description="What the practice sends and when.">
        <SettingRow title="Appointment reminders" description="Email patients a reminder the day before.">
          <FieldControl><Switch defaultChecked /></FieldControl>
        </SettingRow>
        <SettingRow title="Reminder channel" description="Where patient reminders are sent.">
          <Select defaultValue="email">
            <FieldControl>
              <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
            </FieldControl>
            <SelectContent>
              {['Email', 'SMS', 'Letter', 'Phone call', 'Patient app', 'Email and SMS'].map((channel) => (
                <SelectItem key={channel} value={channel.toLowerCase()}>{channel}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </SettingRow>
        <SettingRow title="Slot length" description="The default length of a new appointment.">
          <FieldControl>
            <SegmentedControl defaultValue="15">
              <SegmentedControlItem value="10">10 min</SegmentedControlItem>
              <SegmentedControlItem value="15">15 min</SegmentedControlItem>
              <SegmentedControlItem value="30">30 min</SegmentedControlItem>
            </SegmentedControl>
          </FieldControl>
        </SettingRow>
        <SettingRow title="Online booking" description="Turned off by the practice owner." disabled>
          <FieldControl><Switch /></FieldControl>
        </SettingRow>
      </FormSection>
    </div>
  )
}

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
  DropdownMenuItem, FieldControl, FormSection, isTime, List, ListItem, NumberInput, PageHeader, SegmentedControl, SegmentedControlItem, SettingRow, SettingsLayout, Switch,
  TimeField, toast, ContextualHelp,
} from 'baseplate-ui'
import { HardDrive, MessageSquare } from 'lucide-react'
import { useRef, useState } from 'react'

const saved = () => toast.success('Saved')

export default function SettingsPage() {
  const [daysAhead, setDaysAhead] = useState<number | null>(60)
  const [saving, setSaving] = useState<string>()

  function saveSwitch(key: string) {
    setSaving(key)
    setTimeout(() => {
      setSaving(undefined)
      saved()
    }, 700)
  }
  const [savedDays, setSavedDays] = useState(60)

  function commitDays(value: number | null) {
    if (value === savedDays) return
    if (value !== null && Number.isInteger(value) && value >= 1 && value <= 365) {
      setSavedDays(value)
      saved()
      return
    }
    setDaysAhead(savedDays)
    toast.error('Enter a whole number of days from 1 to 365.')
  }

  const [hours, setHours] = useState<{ opens: string | null; closes: string | null }>({ opens: '08:00', closes: '18:00' })
  const [savedHours, setSavedHours] = useState(hours)

  function commitHours() {
    const { opens, closes } = hours
    if (opens === savedHours.opens && closes === savedHours.closes) return
    if (isTime(opens) && isTime(closes) && opens < closes) {
      setSavedHours(hours)
      saved()
      return
    }
    setHours(savedHours)
    toast.error('Enter both times as 24-hour, with the closing time after the opening time.')
  }

  const hourInputs = { opens: useRef<HTMLInputElement>(null), closes: useRef<HTMLInputElement>(null) }
  const hourField = (key: 'opens' | 'closes') => (
    <TimeField
      ref={hourInputs[key]}
      step={15}
      className="w-36"
      value={hours[key]}
      onValueChange={(time) => setHours((current) => ({ ...current, [key]: time }))}
      // The two times are one setting: it is checked when focus leaves both, so each can be typed in turn.
      onBlur={(event) => {
        if (event.relatedTarget !== hourInputs.opens.current && event.relatedTarget !== hourInputs.closes.current) commitHours()
      }}
      onKeyDown={(event) => event.key === 'Enter' && commitHours()}
    />
  )

  return (
    <SettingsLayout header={<PageHeader title="Settings" description="Changes are saved as you make them." />}>
      <FormSection title="Notifications" description="What the workspace emails and when.">
        <SettingRow title="Renewal reminders" description="Email customers a week before their plan renews." loading={saving === 'reminders'}>
          <FieldControl><Switch defaultChecked onCheckedChange={() => saveSwitch('reminders')} /></FieldControl>
        </SettingRow>
        <SettingRow title="Daily summary" description="Email the day's numbers to the team at 07:00." loading={saving === 'summary'}>
          <FieldControl><Switch onCheckedChange={() => saveSwitch('summary')} /></FieldControl>
        </SettingRow>
      </FormSection>
      <FormSection title="Scheduling" description="How the booking page offers time slots.">
        <SettingRow title="Slot length" description="The default length of a new booking.">
          <FieldControl>
            <SegmentedControl defaultValue="15" onValueChange={saved}>
              <SegmentedControlItem value="10">10 min</SegmentedControlItem>
              <SegmentedControlItem value="15">15 min</SegmentedControlItem>
              <SegmentedControlItem value="30">30 min</SegmentedControlItem>
            </SegmentedControl>
          </FieldControl>
        </SettingRow>
        <SettingRow
          title="Book up to (days)"
          description="How far ahead people can book, from 1 to 365 days."
          contextualHelp={
            <ContextualHelp label="Book up to (days)" title="Booking window">
              Counted from today. Bookings already made stay when you shorten it.
            </ContextualHelp>
          }
        >
          <FieldControl>
            <NumberInput decimals={0} min={1} max={365} unit="days" className="w-36" value={daysAhead} onValueChange={setDaysAhead} onValueCommit={commitDays} />
          </FieldControl>
        </SettingRow>
        <SettingRow title="Opens at" description="The first time people can book. 24-hour, e.g. 08:00.">
          <FieldControl>{hourField('opens')}</FieldControl>
        </SettingRow>
        <SettingRow title="Closes at" description="The last booking ends by this time. 24-hour, e.g. 18:00.">
          <FieldControl>{hourField('closes')}</FieldControl>
        </SettingRow>
      </FormSection>
      <FormSection title="Connected apps" description="Apps that read or write workspace data.">
        <List aria-label="Connected apps" className="col-span-full">
          <ListItem
            id="slack"
            leading={<MessageSquare />}
            title="Slack"
            description="Posts new orders to #sales"
            trailing="Connected Nov 3"
            actionsLabel="Actions for Slack"
            actions={<><DropdownMenuItem onSelect={() => toast('Opening Slack settings')}>Open settings</DropdownMenuItem><DropdownMenuItem onSelect={() => toast.success('Slack sync paused')}>Pause sync</DropdownMenuItem></>}
          />
          <ListItem
            id="drive"
            leading={<HardDrive />}
            title="Google Drive"
            description="Saves invoices as PDF"
            trailing="Connected Oct 18"
            actionsLabel="Actions for Google Drive"
            actions={<><DropdownMenuItem onSelect={() => toast('Opening Google Drive settings')}>Open settings</DropdownMenuItem><DropdownMenuItem onSelect={() => toast.success('Google Drive sync paused')}>Pause sync</DropdownMenuItem></>}
          />
        </List>
      </FormSection>
    </SettingsLayout>
  )
}
```

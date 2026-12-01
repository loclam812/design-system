import {
  FieldControl, FormSection, PageHeader, SettingRow, SettingsLayout, Switch, Tabs, TabsContent, TabsList, TabsTrigger,
  toast,
} from 'design-system'
import { useEffect, useState } from 'react'

const groups = [
  { value: 'notifications', label: 'Notifications', part: 'Patient reminders', row: 'Appointment reminders' },
  { value: 'scheduling', label: 'Scheduling', part: 'Online booking', row: 'Let patients book online' },
  { value: 'team', label: 'Team', part: 'Sign-in', row: 'Two-step sign-in for staff' },
  { value: 'billing', label: 'Billing', part: 'Invoices', row: 'Email invoices' },
  { value: 'privacy', label: 'Privacy', part: 'Practice website', row: 'Show the doctor’s photo to patients' },
]

const tabFromUrl = () => groups.find((g) => `#${g.value}` === window.location.hash)?.value ?? groups[0]!.value

export default function SettingsTabs() {
  const [tab, setTab] = useState(tabFromUrl)
  const [on, setOn] = useState<Record<string, boolean>>({})
  useEffect(() => {
    const sync = () => setTab(tabFromUrl())
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])
  const choose = (value: string) => {
    setTab(value)
    window.history.replaceState(null, '', `#${value}`)
  }
  const change = (value: string) => (checked: boolean) => {
    setOn((current) => ({ ...current, [value]: checked }))
    toast.success('Saved')
  }
  return (
    <SettingsLayout header={<PageHeader headingLevel={3} title="Settings" description="Five groups or more: one tab each." />}>
      <Tabs value={tab} onValueChange={choose}>
        <TabsList aria-label="Settings groups">
          {groups.map((g) => <TabsTrigger key={g.value} value={g.value}>{g.label}</TabsTrigger>)}
        </TabsList>
        {groups.map((g) => (
          <TabsContent key={g.value} value={g.value}>
            <FormSection headingLevel={4} title={g.part} description="Changes are saved as you make them.">
              <SettingRow title={g.row} description="Applies to the whole practice.">
                <FieldControl><Switch checked={on[g.value] ?? false} onCheckedChange={change(g.value)} /></FieldControl>
              </SettingRow>
            </FormSection>
          </TabsContent>
        ))}
      </Tabs>
    </SettingsLayout>
  )
}

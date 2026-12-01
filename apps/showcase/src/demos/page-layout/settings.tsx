import { FieldControl, FormSection, PageHeader, SettingRow, SettingsLayout, Switch, toast } from 'design-system'
import { useEffect, useRef, useState } from 'react'

export default function Settings() {
  const confirmed = false
  const [sync, setSync] = useState(confirmed)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const changeSync = (next: boolean) => {
    setSync(next)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      setSync(confirmed)
      toast.error('Could not save. The calendar connection has expired.')
    }, 600)
  }
  return (
    <SettingsLayout header={<PageHeader headingLevel={3} title="Settings" description="Changes are saved as you make them." />}>
      <FormSection headingLevel={4} title="Calendar" description="Where appointments appear.">
        <SettingRow title="Sync to the practice calendar" description="This save fails on purpose: the switch goes back and a toast says why.">
          <FieldControl><Switch checked={sync} onCheckedChange={changeSync} /></FieldControl>
        </SettingRow>
      </FormSection>
      <FormSection headingLevel={4} title="Payments" description="How patients pay for private services.">
        <SettingRow title="Online payments" description="Only the practice owner can change this.">
          <FieldControl><Switch disabled /></FieldControl>
        </SettingRow>
      </FormSection>
    </SettingsLayout>
  )
}

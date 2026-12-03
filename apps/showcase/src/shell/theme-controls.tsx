import { SegmentedControl, SegmentedControlItem, Tooltip, TooltipContent, TooltipTrigger } from 'design-system'
import { Monitor, Moon, Sun } from 'lucide-react'
import { useRef } from 'react'
import { type Dir, type Mode, type Origin, type Tenant, useSiteTheme } from '../theme'

const tenantLabels: Record<Tenant, string> = { default: 'Default', clinic: 'Clinic', warm: 'Warm' }
const modeItems: { value: Mode; label: string; icon: typeof Sun }[] = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'auto', label: 'Auto', icon: Monitor },
]

export function ThemeControls({ className }: { className?: string }) {
  const { tenant, mode, dir, setTenant, setMode, setDir } = useSiteTheme()
  const pointer = useRef<Origin | undefined>(undefined)

  function changeMode(value: Mode) {
    const focused = document.activeElement?.getBoundingClientRect()
    const origin = pointer.current ?? (focused && { x: focused.left + focused.width / 2, y: focused.top + focused.height / 2 })
    pointer.current = undefined
    setMode(value, origin)
  }

  return (
    <div className={className} onPointerDown={(event) => (pointer.current = { x: event.clientX, y: event.clientY })}>
      <SegmentedControl aria-label="Tenant" value={tenant} onValueChange={(value) => setTenant(value as Tenant)}>
        {(Object.keys(tenantLabels) as Tenant[]).map((value) => (
          <SegmentedControlItem key={value} value={value}>
            {tenantLabels[value]}
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
      <SegmentedControl aria-label="Mode" value={mode} onValueChange={(value) => changeMode(value as Mode)}>
        {modeItems.map(({ value, label, icon: Icon }) => (
          <Tooltip key={value}>
            <TooltipTrigger asChild>
              <SegmentedControlItem value={value} aria-label={label} className="px-2">
                <Icon className="size-4" aria-hidden />
              </SegmentedControlItem>
            </TooltipTrigger>
            <TooltipContent>{label}</TooltipContent>
          </Tooltip>
        ))}
      </SegmentedControl>
      <SegmentedControl aria-label="Direction" value={dir} onValueChange={(value) => setDir(value as Dir)}>
        <SegmentedControlItem value="ltr">LTR</SegmentedControlItem>
        <SegmentedControlItem value="rtl">RTL</SegmentedControlItem>
      </SegmentedControl>
    </div>
  )
}

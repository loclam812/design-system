import { AppBar, AppShell, Avatar, AvatarFallback, Button, Input, InputGroup, InputGroupIcon, SideNav, SideNavFooter, SideNavItem, SideNavLabel } from 'design-system'
import { CalendarDays, CalendarPlus, CircleHelp, FlaskConical, LayoutDashboard, Search, Settings, UserCog, Users } from 'lucide-react'
import type { ReactNode } from 'react'

export type ClinicSection = 'today' | 'appointments' | 'patients' | 'lab-results' | 'booking' | 'team' | 'settings'

const items = [
  { id: 'today', label: 'Today', icon: LayoutDashboard },
  { id: 'appointments', label: 'Appointments', icon: CalendarDays },
  { id: 'patients', label: 'Patients', icon: Users },
  { id: 'lab-results', label: 'Lab results', icon: FlaskConical },
  { id: 'booking', label: 'New booking', icon: CalendarPlus },
  { id: 'team', label: 'Team', icon: UserCog },
  { id: 'settings', label: 'Settings', icon: Settings },
] as const

export function ClinicShell({ active, children }: { active: ClinicSection; children: ReactNode }) {
  const nav = (
    <SideNav>
      <SideNavLabel>Praxis Mitte</SideNavLabel>
      {items.map(({ id, label, icon: Icon }) => (
        <SideNavItem key={id} href={`#${id}`} active={id === active} onClick={(event) => event.preventDefault()}>
          <Icon aria-hidden />
          {label}
        </SideNavItem>
      ))}
      <SideNavFooter>
        <Avatar size="sm">
          <AvatarFallback>Anna Hahn</AvatarFallback>
        </Avatar>
        Dr. Anna Hahn
      </SideNavFooter>
    </SideNav>
  )
  const appBar = (
    <AppBar
      search={
        <InputGroup>
          <InputGroupIcon><Search /></InputGroupIcon>
          <Input type="search" aria-label="Search the practice" placeholder="Search the practice" />
        </InputGroup>
      }
      actions={<Button variant="ghost" size="sm" iconOnly aria-label="Help"><CircleHelp /></Button>}
    />
  )
  return (
    <AppShell className="h-full" nav={nav} appBar={appBar}>
      {children}
    </AppShell>
  )
}

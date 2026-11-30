import { AppBar, AppShell, Avatar, AvatarFallback, SideNav, SideNavFooter, SideNavItem, SideNavLabel } from 'design-system'
import { CalendarDays, CalendarPlus, LayoutDashboard, Settings, UserCog, Users } from 'lucide-react'
import type { ReactNode } from 'react'

export type ClinicSection = 'today' | 'appointments' | 'patients' | 'booking' | 'team' | 'settings'

const items = [
  { id: 'today', label: 'Today', icon: LayoutDashboard },
  { id: 'appointments', label: 'Appointments', icon: CalendarDays },
  { id: 'patients', label: 'Patients', icon: Users },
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
  return (
    <AppShell className="h-full" nav={nav} appBar={<AppBar />}>
      {children}
    </AppShell>
  )
}

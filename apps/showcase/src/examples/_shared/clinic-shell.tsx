import {
  AppBar, AppShell, Avatar, AvatarFallback, BottomNav, BottomNavItem, BottomNavMore, Button, CommandGroup, CommandItem, CommandPalette, CommandPaletteTrigger, NotificationCenter, type NotificationItem, SideNav,
  SideNavFooter, SideNavItem, SideNavLabel, toast,
} from 'baseplate-ui'
import { CalendarDays, CalendarPlus, CircleHelp, FlaskConical, LayoutDashboard, Settings, UserCog, UserPlus, Users } from 'lucide-react'
import { type ReactNode, useContext, useState } from 'react'
import { InPreview } from './preview-context'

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

// The bar has room for four and More, and for one word each.
const barLabels = ['Today', 'Dates', 'Patients', 'Labs']

const recentPatients = ['Ana Weber', 'Jonas Keller', 'Mira Schulz']

const hoursAgo = (hours: number) => new Date(Date.now() - hours * 3_600_000)

const firstNotifications: NotificationItem[] = [
  { id: 'n1', at: hoursAgo(1), href: '#lab-results', unread: true, title: <>Lab results for <strong>Ana Weber</strong> are ready</> },
  { id: 'n2', at: hoursAgo(3), href: '#patients', unread: true, title: <><strong>Dr. Okafor</strong> commented on Jonas Keller</> },
  { id: 'n3', at: hoursAgo(27), href: '#appointments', title: <><strong>Mira Schulz</strong> cancelled Monday 09:30</> },
]

const opening = (target: string) => () => toast(`Opening ${target}`, { description: 'In the product, this goes there directly.' })

export function ClinicShell({ active, children }: { active: ClinicSection; children: ReactNode }) {
  const [searching, setSearching] = useState(false)
  const [query, setQuery] = useState('')
  const inPreview = useContext(InPreview)
  const [notifications, setNotifications] = useState(firstNotifications)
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
      search={<CommandPaletteTrigger placeholder="Search the practice" onClick={() => setSearching(true)} />}
      actions={
        <>
          <NotificationCenter
            notifications={notifications}
            onOpen={(item, event) => {
              event.preventDefault()
              setNotifications((all) => all.map((other) => (other.id === item.id ? { ...other, unread: false } : other)))
              opening(item.href.slice(1))()
            }}
            onMarkAllRead={() => setNotifications((all) => all.map((item) => ({ ...item, unread: false })))}
          />
          <Button variant="ghost" size="sm" iconOnly aria-label="Help"><CircleHelp /></Button>
        </>
      }
    />
  )
  return (
    <AppShell
      className="h-full"
      nav={nav}
      appBar={appBar}
      bottomNav={
        <BottomNav>
          {items.slice(0, barLabels.length).map(({ id, icon: Icon }, index) => (
            <BottomNavItem key={id} icon={<Icon />} href={`#${id}`} active={id === active} onClick={(event) => event.preventDefault()}>
              {barLabels[index]}
            </BottomNavItem>
          ))}
          <BottomNavMore current={items.slice(barLabels.length).find(({ id }) => id === active)?.label} />
        </BottomNav>
      }
    >
      {children}
      <CommandPalette open={searching} onOpenChange={setSearching} onQueryChange={setQuery} shortcut={!inPreview} placeholder="Search pages, patients and actions">
        <CommandGroup heading={query ? 'Patients' : 'Recent'}>
          {recentPatients.map((name) => (
            <CommandItem key={name} value={`patient-${name}`} icon={<Users />} meta="Patient" onSelect={opening(name)}>{name}</CommandItem>
          ))}
        </CommandGroup>
        <CommandGroup heading="Pages">
          {items.map(({ id, label, icon: Icon }) => (
            <CommandItem key={id} value={`page-${id}`} icon={<Icon />} onSelect={opening(label)}>{label}</CommandItem>
          ))}
        </CommandGroup>
        <CommandGroup heading="Actions">
          <CommandItem value="new-appointment" icon={<CalendarPlus />} onSelect={opening('a new appointment')}>New appointment</CommandItem>
          <CommandItem value="invite-teammate" icon={<UserPlus />} onSelect={opening('the invite form')}>Invite teammate</CommandItem>
        </CommandGroup>
      </CommandPalette>
    </AppShell>
  )
}

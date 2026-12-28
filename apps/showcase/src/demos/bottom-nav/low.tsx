import { AppBar, AppShell, BottomNav, BottomNavItem, Page, PageHeader, SideNav, SideNavItem } from 'baseplate-ui'
import { CalendarDays, LayoutDashboard, Settings, Users } from 'lucide-react'
import type { MouseEvent } from 'react'

const destinations = [
  { label: 'Today', icon: LayoutDashboard },
  { label: 'Patients', icon: Users },
  { label: 'Team', icon: CalendarDays },
  { label: 'Settings', icon: Settings },
]
const link = (label: string) => ({ href: `#${label}`, active: label === 'Today', onClick: (event: MouseEvent) => event.preventDefault() })

// Lower than 400px, as at 400% zoom: the same `nav` and `bottomNav`, and the shell shows the menu button in place of the bar.
export default function Low() {
  return (
    <div className="h-64 w-80 max-w-full overflow-hidden ring-1 ring-border">
      <AppShell
        className="h-full"
        nav={
          <SideNav>
            {destinations.map(({ label, icon: Icon }) => (
              <SideNavItem key={label} {...link(label)}><Icon aria-hidden />{label}</SideNavItem>
            ))}
          </SideNav>
        }
        appBar={<AppBar brand={<a href="#Today" onClick={(event) => event.preventDefault()} className="rounded-sm font-display font-semibold text-fg no-underline">Praxis</a>} />}
        bottomNav={
          <BottomNav>
            {destinations.map(({ label, icon: Icon }) => (
              <BottomNavItem key={label} icon={<Icon />} {...link(label)}>{label}</BottomNavItem>
            ))}
          </BottomNav>
        }
      >
        <Page><PageHeader headingLevel={3} title="Today" /></Page>
      </AppShell>
    </div>
  )
}

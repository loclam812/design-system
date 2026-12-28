import { AppBar, AppShell, BottomNav, BottomNavItem, BottomNavMore, Page, PageHeader, SideNav, SideNavItem } from 'baseplate-ui'
import { CalendarDays, FlaskConical, LayoutDashboard, Settings, UserCog, Users } from 'lucide-react'
import { type MouseEvent, useState } from 'react'

const destinations = [
  { label: 'Today', icon: LayoutDashboard },
  { label: 'Dates', icon: CalendarDays },
  { label: 'Patients', icon: Users },
  { label: 'Labs', icon: FlaskConical, count: 2 },
  { label: 'Team', icon: UserCog, count: 3 },
  { label: 'Settings', icon: Settings, count: 4 },
]
const first = destinations.slice(0, 4)
const rest = destinations.slice(4)

export default function More() {
  const [page, setPage] = useState('Today')
  const link = ({ label, count }: (typeof destinations)[number]) => ({
    href: `#${label}`,
    active: page === label,
    count,
    onClick: (event: MouseEvent) => {
      event.preventDefault()
      setPage(label)
    },
  })
  return (
    <div className="h-full w-97.5 max-w-full overflow-hidden ring-1 ring-border">
      <AppShell
        className="h-full"
        nav={
          <SideNav>
            {destinations.map((destination) => (
              <SideNavItem key={destination.label} {...link(destination)}><destination.icon aria-hidden />{destination.label}</SideNavItem>
            ))}
          </SideNav>
        }
        appBar={<AppBar brand={<a href="#Today" onClick={(event) => event.preventDefault()} className="rounded-sm font-display font-semibold text-fg no-underline">Praxis</a>} />}
        bottomNav={
          <BottomNav>
            {first.map((destination) => (
              <BottomNavItem key={destination.label} icon={<destination.icon />} {...link(destination)}>{destination.label}</BottomNavItem>
            ))}
            <BottomNavMore current={rest.find(({ label }) => label === page)?.label} count={rest.reduce((sum, { count = 0 }) => sum + count, 0)} />
          </BottomNav>
        }
      >
        <Page><PageHeader headingLevel={3} title={page} /></Page>
      </AppShell>
    </div>
  )
}

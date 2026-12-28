import { AppBar, AppShell, BottomNav, BottomNavItem, Page, PageHeader, SideNav, SideNavItem } from 'baseplate-ui'
import { CalendarDays, LayoutDashboard, Settings, Users } from 'lucide-react'
import { type MouseEvent, useState } from 'react'

const destinations = [
  { label: 'Heute', icon: LayoutDashboard },
  { label: 'Patienten', icon: Users, count: 4 },
  { label: 'Team', icon: CalendarDays },
  { label: 'Einstellungen', icon: Settings },
]
const main = { main: 'Hauptnavigation' }

// Every word the pieces speak is passed in the page's language; the longest label takes a second line.
export default function German() {
  const [page, setPage] = useState('Heute')
  const link = ({ label, count }: (typeof destinations)[number]) => ({
    href: `#${label}`,
    active: page === label,
    count,
    labels: { count: (n: number) => `${n} zu prüfen` },
    onClick: (event: MouseEvent) => {
      event.preventDefault()
      setPage(label)
    },
  })
  return (
    <div lang="de" className="h-full w-80 max-w-full overflow-hidden ring-1 ring-border">
      <AppShell
        className="h-full"
        labels={{ skipToContent: 'Zum Inhalt springen', close: 'Schließen' }}
        nav={
          <SideNav labels={main}>
            {destinations.map((destination) => (
              <SideNavItem key={destination.label} {...link(destination)}><destination.icon aria-hidden />{destination.label}</SideNavItem>
            ))}
          </SideNav>
        }
        appBar={<AppBar labels={{ openNavigation: 'Navigation öffnen' }} brand={<a href="#Heute" onClick={(event) => event.preventDefault()} className="rounded-sm font-display font-semibold text-fg no-underline">Praxis</a>} />}
        bottomNav={
          <BottomNav labels={main}>
            {destinations.map((destination) => (
              <BottomNavItem key={destination.label} icon={<destination.icon />} {...link(destination)}>{destination.label}</BottomNavItem>
            ))}
          </BottomNav>
        }
      >
        <Page><PageHeader headingLevel={3} title={page} /></Page>
      </AppShell>
    </div>
  )
}

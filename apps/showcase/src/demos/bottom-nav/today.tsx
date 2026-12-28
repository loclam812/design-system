import {
  AppBar, AppShell, Avatar, AvatarFallback, BottomNav, BottomNavItem, Button, Card, CardContent, Page, PageHeader, SideNav, SideNavItem, toast,
} from 'baseplate-ui'
import { CalendarDays, LayoutDashboard, Settings, Users } from 'lucide-react'
import { type MouseEvent, useState } from 'react'

const destinations = [
  { label: 'Today', icon: LayoutDashboard },
  { label: 'Patients', icon: Users, count: 4 },
  { label: 'Team', icon: CalendarDays },
  { label: 'Settings', icon: Settings },
]

// Four destinations, so no drawer is left on a phone: what is not a destination lives in the app bar.
export default function Today() {
  const [page, setPage] = useState('Today')
  const link = ({ label, count }: (typeof destinations)[number]) => ({
    href: `#${label}`,
    active: page === label,
    count,
    labels: { count: (n: number) => `${n} to review` },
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
        appBar={
          <AppBar
            brand={<a href="#Today" onClick={(event) => event.preventDefault()} className="rounded-sm font-display font-semibold text-fg no-underline">Praxis</a>}
            actions={
              <Button variant="ghost" size="sm" iconOnly aria-label="AH, Profile" onClick={() => setPage('Profile')}>
                <Avatar size="sm"><AvatarFallback>Anna Hahn</AvatarFallback></Avatar>
              </Button>
            }
          />
        }
        bottomNav={
          <BottomNav>
            {destinations.map((destination) => (
              <BottomNavItem key={destination.label} icon={<destination.icon />} {...link(destination)}>{destination.label}</BottomNavItem>
            ))}
          </BottomNav>
        }
      >
        <Page>
          <PageHeader headingLevel={3} title={page} />
          <Card>
            <CardContent>
              <Button variant="outline" onClick={() => toast('Note saved', { action: { label: 'Undo', onClick: () => {} } })}>Save note</Button>
            </CardContent>
          </Card>
        </Page>
      </AppShell>
    </div>
  )
}

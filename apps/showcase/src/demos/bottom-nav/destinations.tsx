import { Alert, AppBar, AppShell, BottomNav, BottomNavItem, Button, Page, PageHeader, SegmentedControl, SegmentedControlItem, SideNav, SideNavItem, Skeleton } from 'baseplate-ui'
import { CalendarDays, LayoutDashboard, Users } from 'lucide-react'
import { useRef, useState } from 'react'

const destinations = [
  { id: 'today', label: 'Today', icon: LayoutDashboard },
  { id: 'patients', label: 'Patients', icon: Users },
  { id: 'team', label: 'Team', icon: CalendarDays },
]

export default function Destinations() {
  const [state, setState] = useState('loading')
  const content = useRef<HTMLDivElement>(null)
  const loading = state === 'loading'
  const failed = state === 'failed'
  // Retry removes itself, so focus moves to the page's heading instead of falling to the page.
  const retry = () => {
    content.current?.querySelector<HTMLElement>('h3')?.focus()
    setState('loading')
  }
  return (
    <div className="h-full w-97.5 max-w-full overflow-hidden ring-1 ring-border">
      <AppShell
        className="h-full"
        nav={failed ? null : (
          <SideNav>
            {loading ? (
              <>
                <span role="status" className="sr-only">Loading</span>
                {[0, 1, 2].map((row) => <Skeleton key={row} className="my-2 w-3/4" />)}
              </>
            ) : destinations.map(({ id, label, icon: Icon }) => (
              <SideNavItem key={id} href={`#${id}`} active={id === 'today'} onClick={(event) => event.preventDefault()}><Icon aria-hidden />{label}</SideNavItem>
            ))}
          </SideNav>
        )}
        appBar={<AppBar brand={<a href="#Today" onClick={(event) => event.preventDefault()} className="rounded-sm font-display font-semibold text-fg no-underline">Praxis</a>} />}
        bottomNav={failed ? undefined : (
          <BottomNav loading={loading}>
            {destinations.map(({ id, label, icon: Icon }) => (
              <BottomNavItem key={id} icon={<Icon />} href={`#${id}`} active={id === 'today'} onClick={(event) => event.preventDefault()}>{label}</BottomNavItem>
            ))}
          </BottomNav>
        )}
      >
        <div ref={content}>
          <Page>
            {failed && (
              <Alert variant="warning" live>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  Sections could not load.
                  <Button variant="outline" size="sm" onClick={retry}>Retry</Button>
                </div>
              </Alert>
            )}
            <PageHeader headingLevel={3} title="Today" />
            <SegmentedControl aria-label="Destinations" value={state} onValueChange={setState}>
              <SegmentedControlItem value="loading">Loading</SegmentedControlItem>
              <SegmentedControlItem value="loaded">Loaded</SegmentedControlItem>
              <SegmentedControlItem value="failed">Failed</SegmentedControlItem>
            </SegmentedControl>
          </Page>
        </div>
      </AppShell>
    </div>
  )
}

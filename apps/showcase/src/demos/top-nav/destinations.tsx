import {
  Alert, AppBar, AppShell, Button, Page, PageHeader, SegmentedControl, SegmentedControlItem, SideNav, SideNavItem, Skeleton, TopNav, TopNavItem,
} from 'baseplate-ui'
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
    <div className="flex h-full flex-col gap-2">
      <SegmentedControl aria-label="Destinations" className="self-start" value={state} onValueChange={setState}>
        <SegmentedControlItem value="loading">Loading</SegmentedControlItem>
        <SegmentedControlItem value="loaded">Loaded</SegmentedControlItem>
        <SegmentedControlItem value="failed">Failed</SegmentedControlItem>
      </SegmentedControl>
      <AppShell
        className="min-h-0 flex-1"
        sidebar={false}
        topNavFrom={768}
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
        appBar={
          <AppBar
            brand={<a href="#today" onClick={(event) => event.preventDefault()} className="rounded-sm font-display font-semibold text-fg no-underline">Praxis</a>}
            nav={failed ? undefined : (
              <TopNav loading={loading}>
                {destinations.map(({ id, label }) => (
                  <TopNavItem key={id} href={`#${id}`} active={id === 'today'} onClick={(event) => event.preventDefault()}>{label}</TopNavItem>
                ))}
              </TopNav>
            )}
          />
        }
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
          </Page>
        </div>
      </AppShell>
    </div>
  )
}

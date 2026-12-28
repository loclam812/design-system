import {
  AppBar, AppShell, BottomNav, BottomNavItem, BottomNavMore, Button, Field, FieldControl, FieldLabel, FormLayout, FormSection, Input, PageHeader, SideNav, SideNavItem, Textarea,
} from 'baseplate-ui'
import { CalendarDays, CalendarPlus, FlaskConical, LayoutDashboard, Settings, UserCog, Users } from 'lucide-react'
import type { MouseEvent } from 'react'

const destinations = [
  { label: 'Today', icon: LayoutDashboard },
  { label: 'Dates', icon: CalendarDays },
  { label: 'Patients', icon: Users },
  { label: 'Labs', icon: FlaskConical },
  { label: 'Booking', icon: CalendarPlus },
  { label: 'Team', icon: UserCog },
  { label: 'Settings', icon: Settings },
]
const link = (label: string) => ({ href: `#${label}`, active: label === 'Booking', onClick: (event: MouseEvent) => event.preventDefault() })

// Six destinations, and the form is not among the four of the bar, so More holds the mark; its ActionBar stays in the page, above the bar.
export default function Booking() {
  return (
    <div className="h-full w-97.5 max-w-full overflow-hidden ring-1 ring-border">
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
            {destinations.slice(0, 4).map(({ label, icon: Icon }) => (
              <BottomNavItem key={label} icon={<Icon />} {...link(label)}>{label}</BottomNavItem>
            ))}
            <BottomNavMore current="Booking" />
          </BottomNav>
        }
      >
        <FormLayout
          onSubmit={(event) => event.preventDefault()}
          header={<PageHeader headingLevel={3} title="New appointment" />}
          actions={
            <>
              <Button type="button" variant="outline">Cancel</Button>
              <Button type="submit">Book appointment</Button>
            </>
          }
        >
          <FormSection headingLevel={4} title="Who and what">
            <Field required>
              <FieldLabel>Patient</FieldLabel>
              <FieldControl><Input /></FieldControl>
            </Field>
            <Field className="col-span-full">
              <FieldLabel>Reason for visit</FieldLabel>
              <FieldControl><Textarea /></FieldControl>
            </Field>
          </FormSection>
        </FormLayout>
      </AppShell>
    </div>
  )
}

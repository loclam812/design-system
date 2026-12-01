import {
  ActionBar, AppBar, AppShell, AuthHeader, AuthLayout, Avatar, AvatarFallback, Badge, Button, Card, CardContent, CardHeader, CardTitle,
  Field, FieldControl, FieldLabel, FormSection, Input, ListLayout, Page, PageHeader, SideNav, SideNavFooter, SideNavItem,
  SideNavLabel, SplitLayout, SplitList, SplitListItem, StatePage,
} from 'design-system'
import { CalendarDays, Plus, Settings, Users } from 'lucide-react'

// Layout thumbnails are real compositions drawn at a fixed size and scaled down to fit the card.
function Scaled({ children, scale = 0.42, width = 720, height = 380 }: { children: React.ReactNode; scale?: number; width?: number; height?: number }) {
  return (
    <div style={{ width: width * scale, height: height * scale }} className="overflow-hidden rounded-md border border-border bg-bg">
      <div style={{ width, height, transform: `scale(${scale})`, transformOrigin: 'top left' }} className="@container overflow-hidden">{children}</div>
    </div>
  )
}

export function AppShellThumb() {
  return (
    <Scaled>
      <AppShell
        className="h-full"
        nav={
          <SideNav>
            <SideNavLabel>Clinic</SideNavLabel>
            <SideNavItem asChild><span><CalendarDays aria-hidden />Today</span></SideNavItem>
            <SideNavItem asChild active><span><Users aria-hidden />Patients</span></SideNavItem>
            <SideNavItem asChild><span><Settings aria-hidden />Settings</span></SideNavItem>
            <SideNavFooter>Dr. Hahn</SideNavFooter>
          </SideNav>
        }
        appBar={<AppBar actions={<Avatar size="sm"><AvatarFallback>Dr. Hahn</AvatarFallback></Avatar>} />}
      >
        <Page><PageHeader title="Patients" description="148 active" /></Page>
      </AppShell>
    </Scaled>
  )
}

export function PageThumb() {
  return (
    <Scaled>
      <Page>
        <PageHeader title="Ana Weber" meta={<Badge variant="success">Active</Badge>} actions={<Button><Plus />Book appointment</Button>} />
        <Card><CardHeader><CardTitle>Recent visits</CardTitle></CardHeader><CardContent>Check-up on Nov 12 with Dr. Hahn.</CardContent></Card>
      </Page>
    </Scaled>
  )
}

export function PageLayoutsThumb() {
  return (
    <Scaled>
      <ListLayout
        header={<PageHeader title="Appointments" actions={<Button><Plus />New appointment</Button>} />}
        toolbar={<Input aria-label="Search" placeholder="Patient name" />}
        summary="3 of 24 appointments"
      >
        <Card><CardContent>08:30 · Ana Weber · Check-up</CardContent></Card>
      </ListLayout>
    </Scaled>
  )
}

export function FormSectionThumb() {
  return (
    <Scaled height={400}>
      <div className="flex h-full flex-col">
        <Page className="flex-1">
          <FormSection title="Personal details" description="As printed on the insurance card.">
            <Field required><FieldLabel>First name</FieldLabel><FieldControl><Input /></FieldControl></Field>
            <Field required><FieldLabel>Last name</FieldLabel><FieldControl><Input /></FieldControl></Field>
          </FormSection>
        </Page>
        <ActionBar status="All changes saved"><Button variant="outline">Cancel</Button><Button>Save patient</Button></ActionBar>
      </div>
    </Scaled>
  )
}

export function StatePageThumb() {
  return (
    <Scaled scale={0.5} width={560} height={300}>
      <StatePage code="404" title="Page not found" description="The page was moved or never existed. Your data is safe." actions={<Button>Go to Today</Button>} />
    </Scaled>
  )
}

export function AuthLayoutThumb() {
  return (
    <Scaled height={300}>
      <AuthLayout brand="Praxis Mitte" headline="A calmer front desk, every morning." description="Appointments, patient records and reminders in one quiet place." className="h-full">
        <AuthHeader title="Sign in" description="Welcome back." headingLevel={3} />
        <Field><FieldLabel>Email</FieldLabel><FieldControl><Input /></FieldControl></Field>
        <Button>Sign in</Button>
      </AuthLayout>
    </Scaled>
  )
}

export function SplitLayoutThumb() {
  return (
    <Scaled>
      <SplitLayout
        listLabel="Lab results"
        detailOpen
        listHeader={<p className="font-display text-h3 font-semibold">Lab results · 3</p>}
        list={
          <SplitList>
            <SplitListItem asChild current title="Ana Weber" meta="Fasting glucose · 08:10" badge={<Badge variant="warning">High</Badge>}><span /></SplitListItem>
            <SplitListItem asChild title="Jonas Keller" meta="Blood count · 07:52"><span /></SplitListItem>
            <SplitListItem asChild title="Mira Schulz" meta="HbA1c · 07:44"><span /></SplitListItem>
          </SplitList>
        }
      >
        <Page>
          <PageHeader headingLevel={3} title="Fasting glucose" description="Ana Weber · received 08:10" actions={<Button>Mark reviewed</Button>} />
          <Card><CardContent>126 mg/dL · range 70–99</CardContent></Card>
        </Page>
      </SplitLayout>
    </Scaled>
  )
}

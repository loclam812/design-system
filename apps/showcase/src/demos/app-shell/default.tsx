import {
  AppBar, AppShell, Avatar, AvatarFallback, Button, Input, InputGroup, InputGroupIcon, Page, PageHeader,
  SideNav, SideNavFooter, SideNavItem, SideNavLabel,
} from 'design-system'
import { CalendarDays, HelpCircle, Search, Settings, Users } from 'lucide-react'

export default function Default() {
  return (
    <AppShell
      className="h-full"
      nav={
        <SideNav>
          <SideNavLabel>Clinic</SideNavLabel>
          <SideNavItem href="#today"><CalendarDays aria-hidden />Today</SideNavItem>
          <SideNavItem href="#patients" active><Users aria-hidden />Patients</SideNavItem>
          <SideNavItem href="#settings"><Settings aria-hidden />Settings</SideNavItem>
          <SideNavFooter>Dr. Hahn</SideNavFooter>
        </SideNav>
      }
      appBar={
        <AppBar
          search={
            <InputGroup>
              <InputGroupIcon><Search /></InputGroupIcon>
              <Input aria-label="Search" placeholder="Search patients (⌘K)" />
            </InputGroup>
          }
          actions={
            <>
              <Button variant="ghost" size="sm" iconOnly aria-label="Help"><HelpCircle /></Button>
              <Avatar size="sm"><AvatarFallback>Dr. Hahn</AvatarFallback></Avatar>
            </>
          }
        />
      }
    >
      <Page>
        <PageHeader headingLevel={3} title="Patients" description="148 active patients" />
      </Page>
    </AppShell>
  )
}

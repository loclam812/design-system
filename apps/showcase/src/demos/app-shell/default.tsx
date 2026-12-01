import {
  AppBar, AppShell, Avatar, AvatarFallback, Button, CommandGroup, CommandItem, CommandPalette, CommandPaletteTrigger, Page,
  PageHeader, SideNav, SideNavFooter, SideNavItem, SideNavLabel,
} from 'design-system'
import { CalendarDays, HelpCircle, Settings, Users } from 'lucide-react'
import { useState } from 'react'

export default function Default() {
  const [open, setOpen] = useState(false)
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
          search={<CommandPaletteTrigger onClick={() => setOpen(true)} />}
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
      <CommandPalette open={open} onOpenChange={setOpen}>
        <CommandGroup heading="Pages">
          <CommandItem value="calendar" icon={<CalendarDays />}>Calendar</CommandItem>
          <CommandItem value="people" icon={<Users />}>People</CommandItem>
          <CommandItem value="settings" icon={<Settings />}>Settings</CommandItem>
        </CommandGroup>
      </CommandPalette>
    </AppShell>
  )
}

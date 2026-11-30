import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  Badge,
  Button,
  Field,
  FieldControl,
  FieldLabel,
  FieldMessage,
  Input,
  Page,
  PageHeader,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SegmentedControl,
  SegmentedControlItem,
  SettingRow,
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  ToggleGroup,
  ToggleGroupItem,
  toast,
} from 'design-system'
import { Plus } from 'lucide-react'
import { useRef, useState, type FormEvent, type MouseEvent } from 'react'
import { ClinicShell } from '../_shared/clinic-shell'
import { members as seed, type Member, type Role } from './data'

const saved = () => toast.success('Saved')

function Notifications() {
  return (
    <>
      <SettingRow title="Appointment reminders" description="Email patients a reminder the day before.">
        <FieldControl><Switch defaultChecked onCheckedChange={saved} /></FieldControl>
      </SettingRow>
      <SettingRow title="Daily summary" description="Email the schedule to staff at 07:00 each morning.">
        <FieldControl><Switch onCheckedChange={saved} /></FieldControl>
      </SettingRow>
      <SettingRow title="Cancellation alerts" description="Tell reception when a patient cancels within 24 hours.">
        <FieldControl><Switch defaultChecked onCheckedChange={saved} /></FieldControl>
      </SettingRow>
      <SettingRow title="Reminder channel" description="Where patient reminders are sent.">
        <Select defaultValue="email" onValueChange={saved}>
          <FieldControl>
            <SelectTrigger className="w-full @xl:w-50">
              <SelectValue />
            </SelectTrigger>
          </FieldControl>
          <SelectContent>
            <SelectItem value="email">Email</SelectItem>
            <SelectItem value="sms">SMS</SelectItem>
          </SelectContent>
        </Select>
      </SettingRow>
    </>
  )
}

function Scheduling() {
  return (
    <>
      <SettingRow title="Slot length" description="The default length of a new appointment.">
        <FieldControl>
          <SegmentedControl defaultValue="15" onValueChange={saved}>
            <SegmentedControlItem value="10">10 min</SegmentedControlItem>
            <SegmentedControlItem value="15">15 min</SegmentedControlItem>
            <SegmentedControlItem value="30">30 min</SegmentedControlItem>
          </SegmentedControl>
        </FieldControl>
      </SettingRow>
      <SettingRow title="Opening days" description="Patients can only book on these days.">
        <FieldControl>
          <ToggleGroup defaultValue={['mon', 'tue', 'wed', 'thu', 'fri']} onValueChange={saved}>
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
              <ToggleGroupItem key={day} value={day.toLowerCase()}>
                {day}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </FieldControl>
      </SettingRow>
      <SettingRow title="Online booking" description="Let patients book from the clinic website.">
        <FieldControl><Switch defaultChecked onCheckedChange={saved} /></FieldControl>
      </SettingRow>
    </>
  )
}

function Team() {
  const [members, setMembers] = useState<Member[]>(seed)
  const [inviteOpen, setInviteOpen] = useState(false)
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<Role>('Reception')
  const [emailError, setEmailError] = useState<string>()
  const emailRef = useRef<HTMLInputElement>(null)
  const [removing, setRemoving] = useState<Member>()
  const [pending, setPending] = useState(false)

  function confirmRemove(event: MouseEvent) {
    event.preventDefault()
    setPending(true)
    setTimeout(() => {
      setMembers((current) => current.filter((m) => m !== removing))
      toast.success(`${removing?.name} removed`)
      setPending(false)
      setRemoving(undefined)
    }, 1500)
  }

  function invite(event: FormEvent) {
    event.preventDefault()
    const problem = !/^\S+@\S+\.\S+$/.test(email)
      ? 'Enter an email like name@clinic.de.'
      : members.some((m) => m.email.toLowerCase() === email.toLowerCase())
        ? 'This person is already on the team.'
        : undefined
    setEmailError(problem)
    if (problem) return emailRef.current?.focus()
    setMembers((current) => [...current, { name: email.split('@')[0]!, email, role, status: 'Invited' }])
    setInviteOpen(false)
    setEmail('')
    setEmailError(undefined)
    toast.success(`Invitation sent to ${email}`)
  }

  return (
    <div className="grid gap-4 pt-4">
      <div className="flex justify-end">
        <Button onClick={() => setInviteOpen(true)}>
          <Plus aria-hidden />
          Invite teammate
        </Button>
      </div>
      <Table aria-label="Team members">
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {members.map((m) => (
            <TableRow key={m.email}>
              <TableCell>
                <span className="font-medium">{m.name}</span>
                <span className="block text-caption text-fg-muted">{m.email}</span>
              </TableCell>
              <TableCell>{m.role}</TableCell>
              <TableCell>
                <Badge variant={m.status === 'Active' ? 'success' : 'warning'}>{m.status}</Badge>
              </TableCell>
              <TableCell className="text-right">
                {m.role === 'Admin' ? (
                  <span className="text-small text-fg-muted">Practice owner</span>
                ) : (
                  <Button variant="ghost" size="sm" onClick={() => setRemoving(m)}>
                    Remove
                  </Button>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Sheet open={inviteOpen} onOpenChange={setInviteOpen}>
        <SheetContent>
          <form noValidate onSubmit={invite} className="flex min-h-0 flex-1 flex-col">
            <SheetHeader>
              <SheetTitle>Invite teammate</SheetTitle>
              <SheetDescription>They get an email with a link to create their account.</SheetDescription>
            </SheetHeader>
            <SheetBody className="grid content-start gap-4">
              <Field required error={emailError}>
                <FieldLabel>Work email</FieldLabel>
                <FieldControl>
                  <Input ref={emailRef} type="email" placeholder="name@praxis-mitte.de" value={email} onChange={(e) => { setEmail(e.target.value); setEmailError(undefined) }} />
                </FieldControl>
                <FieldMessage />
              </Field>
              <Field>
                <FieldLabel>Role</FieldLabel>
                <Select value={role} onValueChange={(v) => setRole(v as Role)}>
                  <FieldControl>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                  </FieldControl>
                  <SelectContent>
                    <SelectItem value="Reception">Reception</SelectItem>
                    <SelectItem value="Doctor">Doctor</SelectItem>
                    <SelectItem value="Admin">Admin</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
            </SheetBody>
            <SheetFooter>
              <Button type="button" variant="outline" onClick={() => setInviteOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Send invitation</Button>
            </SheetFooter>
          </form>
        </SheetContent>
      </Sheet>
      <AlertDialog open={removing !== undefined} onOpenChange={(open) => !open && !pending && setRemoving(undefined)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove {removing?.name}?</AlertDialogTitle>
            <AlertDialogDescription>They lose access to Praxis Mitte right away. Their past appointments stay on record.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>Keep</AlertDialogCancel>
            <AlertDialogAction variant="danger" loading={pending} onClick={confirmRemove}>
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

export function SettingsExample() {
  const [tab, setTab] = useState('notifications')
  return (
    <ClinicShell active="settings">
      <Page>
        <PageHeader title="Settings" description="Praxis Mitte · Berlin" />
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList aria-label="Settings sections">
            <TabsTrigger value="notifications">Notifications</TabsTrigger>
            <TabsTrigger value="scheduling">Scheduling</TabsTrigger>
            <TabsTrigger value="team">Team</TabsTrigger>
          </TabsList>
          <TabsContent forceMount value="notifications" hidden={tab !== 'notifications'} className="pt-4">
            <h2 className="text-h2">Notifications</h2>
            <p className="mt-1 text-small text-fg-muted">Changes save as you make them.</p>
            <Notifications />
          </TabsContent>
          <TabsContent forceMount value="scheduling" hidden={tab !== 'scheduling'} className="pt-4">
            <h2 className="text-h2">Scheduling</h2>
            <p className="mt-1 text-small text-fg-muted">Changes save as you make them.</p>
            <Scheduling />
          </TabsContent>
          <TabsContent forceMount value="team" hidden={tab !== 'team'} className="pt-4">
            <h2 className="text-h2">Team</h2>
            <p className="mt-1 text-small text-fg-muted">Who can sign in to Praxis Mitte.</p>
            <Team />
          </TabsContent>
        </Tabs>
      </Page>
    </ClinicShell>
  )
}

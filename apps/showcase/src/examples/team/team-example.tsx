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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Field,
  FieldControl,
  FieldLabel,
  FieldMessage,
  Input,
  ListLayout,
  MultiSelect,
  PageHeader,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  List,
  ListItem,
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  TreeView,
  type TreeViewItem,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  toast,
} from 'baseplate-ui'
import { MoreHorizontal, Plus } from 'lucide-react'
import { useRef, useState, type FormEvent, type MouseEvent } from 'react'
import { ClinicShell } from '../_shared/clinic-shell'
import { members as seed, type Member, type Role } from './data'

const permissions: TreeViewItem[] = [
  {
    id: 'patients',
    label: 'Patients',
    children: [
      { id: 'patients.view', label: 'View records' },
      { id: 'patients.edit', label: 'Edit records' },
      { id: 'patients.upload', label: 'Upload documents' },
    ],
  },
  {
    id: 'schedule',
    label: 'Schedule',
    children: [
      { id: 'schedule.view', label: 'View the schedule' },
      { id: 'schedule.book', label: 'Book and move appointments' },
    ],
  },
  {
    id: 'billing',
    label: 'Billing',
    children: [
      { id: 'billing.view', label: 'View invoices' },
      { id: 'billing.refund', label: 'Issue refunds' },
    ],
  },
]

const rolePermissions: Record<Role, string[]> = {
  Reception: ['patients.view', 'schedule', 'schedule.view', 'schedule.book', 'billing.view'],
  Doctor: ['patients', 'patients.view', 'patients.edit', 'patients.upload', 'schedule.view'],
  Admin: ['patients', 'patients.view', 'patients.edit', 'patients.upload', 'schedule', 'schedule.view', 'schedule.book', 'billing', 'billing.view', 'billing.refund'],
}

const teamOptions = ['Front desk', 'Cardiology', 'Pediatrics', 'Lab', 'Billing', 'Night shift', 'Weekend', 'Telehealth'].map((team) => ({ value: team, label: team }))

export function TeamExample() {
  const [members, setMembers] = useState<Member[]>(seed)
  const [inviteOpen, setInviteOpen] = useState(false)
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<Role>('Reception')
  const [granted, setGranted] = useState(rolePermissions.Reception)
  const [teams, setTeams] = useState<string[]>([])
  const [notify, setNotify] = useState<string[]>([])
  const [emailError, setEmailError] = useState<string>()
  const emailRef = useRef<HTMLInputElement>(null)
  const [removing, setRemoving] = useState<Member>()
  const menuButton = useRef<HTMLElement | null>(null)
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
    setTeams([])
    setNotify([])
    setEmailError(undefined)
    const told = members.filter((m) => notify.includes(m.email)).map((m) => m.name)
    const note = told.length > 0 ? ` ${new Intl.ListFormat('en', { type: 'conjunction' }).format(told)} ${told.length === 1 ? 'was' : 'were'} told.` : ''
    toast.success(`Invitation sent to ${email}.${note}`)
  }

  return (
    <ClinicShell active="team">
      <ListLayout
        header={
          <PageHeader
            title="Team"
            description="Who can sign in to Praxis Mitte."
            actions={
              <Button onClick={() => setInviteOpen(true)}>
                <Plus aria-hidden />
                Invite teammate
              </Button>
            }
          />
        }
        summary={`${members.length} ${members.length === 1 ? 'person' : 'people'}`}
      >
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
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button data-actions={m.email} variant="ghost" size="sm" iconOnly aria-label={`Actions for ${m.name}`}>
                          <MoreHorizontal aria-hidden />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem variant="danger" onSelect={() => { menuButton.current = document.querySelector<HTMLElement>(`[data-actions=${JSON.stringify(m.email)}]`); setRemoving(m) }}>
                          Remove
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </ListLayout>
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
                <Select value={role} onValueChange={(v) => { setRole(v as Role); setGranted(rolePermissions[v as Role]) }}>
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
              <div className="grid gap-1.5">
                <span id="invite-permissions" className="text-small font-medium text-fg">Permissions</span>
                <div className="rounded-md border border-border p-1">
                  <TreeView
                    aria-labelledby="invite-permissions"
                    items={permissions}
                    selectionMode="multiple"
                    selected={granted}
                    onSelectedChange={setGranted}
                    defaultExpanded={['patients', 'schedule', 'billing']}
                  />
                </div>
              </div>
              <Field help="Optional. They see the schedules of these teams.">
                <FieldLabel>Teams</FieldLabel>
                <FieldControl>
                  <MultiSelect options={teamOptions} value={teams} onValueChange={setTeams} placeholder="Choose teams" />
                </FieldControl>
                <FieldMessage />
              </Field>
              <div className="grid gap-1.5">
                <span aria-hidden="true" className="text-small font-medium text-fg">Tell teammates</span>
                <div className="rounded-md border border-border">
                  <List aria-label="Tell teammates" selectionMode="multiple" selected={notify} onSelectedChange={setNotify}>
                    {members.filter((m) => m.status === 'Active').map((m) => (
                      <ListItem key={m.email} id={m.email} title={m.name} description={m.role} />
                    ))}
                  </List>
                </div>
              </div>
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
        <AlertDialogContent onCloseAutoFocus={(event) => { event.preventDefault(); menuButton.current?.focus() }}>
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
    </ClinicShell>
  )
}

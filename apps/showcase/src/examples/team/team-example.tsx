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
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  toast,
} from 'design-system'
import { MoreHorizontal, Plus } from 'lucide-react'
import { useRef, useState, type FormEvent, type MouseEvent } from 'react'
import { ClinicShell } from '../_shared/clinic-shell'
import { members as seed, type Member, type Role } from './data'

const teamOptions = ['Front desk', 'Cardiology', 'Pediatrics', 'Lab', 'Billing', 'Night shift', 'Weekend', 'Telehealth'].map((team) => ({ value: team, label: team }))

export function TeamExample() {
  const [members, setMembers] = useState<Member[]>(seed)
  const [inviteOpen, setInviteOpen] = useState(false)
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<Role>('Reception')
  const [teams, setTeams] = useState<string[]>([])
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
    setTeams([])
    setEmailError(undefined)
    toast.success(`Invitation sent to ${email}`)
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
                        <Button variant="ghost" size="sm" iconOnly aria-label={`Actions for ${m.name}`}>
                          <MoreHorizontal aria-hidden />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem variant="danger" onSelect={() => setRemoving(m)}>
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
              <Field help="Optional. They see the schedules of these teams.">
                <FieldLabel>Teams</FieldLabel>
                <FieldControl>
                  <MultiSelect options={teamOptions} value={teams} onValueChange={setTeams} placeholder="Choose teams" />
                </FieldControl>
                <FieldMessage />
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
    </ClinicShell>
  )
}

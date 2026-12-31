import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFacts,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  Badge,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  EmptyState,
  FilterBar,
  FilterMultiSelect,
  FilterSelect,
  ListLayout,
  Page,
  PageHeader,
  Pagination,
  StatePage,
  Table,
  TableBody,
  TableCell,
  TableEmpty,
  TableHead,
  TableHeader,
  TableLoading,
  TableRow,
  toast,
} from 'baseplate-ui'
import { CloudOff, MoreHorizontal, Plus, Search } from 'lucide-react'
import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { ClinicShell } from '../_shared/clinic-shell'
import { appointments as seed, doctors, statusVariant, type Appointment, type Status } from './data'

const pageSize = 8
const statuses: Status[] = ['Booked', 'Checked in', 'In progress', 'Completed', 'Cancelled']

type View = 'ready' | 'loading' | 'error'

const canCheckIn = (row: Appointment) => row.status === 'Booked'
const canCancel = (row: Appointment) => row.status !== 'Completed' && row.status !== 'Cancelled'

export function AppointmentsExample({ state = 'ready' }: { state?: string }) {
  const [rows, setRows] = useState<Appointment[]>(seed)
  const [view, setView] = useState<View>(state as View)
  const [query, setQuery] = useState('')
  const [doctor, setDoctor] = useState<string>()
  const [status, setStatus] = useState<string[]>([])
  const [page, setPage] = useState(1)
  const [cancelling, setCancelling] = useState<Appointment>()
  const menuButton = useRef<HTMLElement | null>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const [pending, setPending] = useState(false)

  useEffect(() => {
    if (view !== 'loading' || state === 'loading') return
    const timer = setTimeout(() => setView('ready'), 1200)
    return () => clearTimeout(timer)
  }, [view, state])

  const filtered = rows.filter(
    (row) =>
      (doctor === undefined || row.doctor === doctor) &&
      (status.length === 0 || status.includes(row.status)) &&
      `${row.patient} ${row.id}`.toLowerCase().includes(query.trim().toLowerCase()),
  )
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const current = Math.min(page, pageCount)
  const visible = filtered.slice((current - 1) * pageSize, current * pageSize)

  function clearFilters() {
    setQuery('')
    setDoctor(undefined)
    setStatus([])
    setPage(1)
  }

  function setRowStatus(row: Appointment, next: Status) {
    setRows((all) => all.map((r) => (r.id === row.id ? { ...r, status: next } : r)))
    toast.success(`${row.patient}: ${next.toLowerCase()}`)
  }

  function confirmCancel(event: MouseEvent) {
    event.preventDefault()
    if (!cancelling) return
    setPending(true)
    setTimeout(() => {
      setRowStatus(cancelling, 'Cancelled')
      setPending(false)
      setCancelling(undefined)
    }, 1500)
  }

  const header = (
    <PageHeader
      title="Appointments"
      description={`Monday, Nov 23 · ${rows.filter((r) => r.status !== 'Cancelled').length} appointments today`}
      actions={
        <Button onClick={() => toast('Opening the booking form')}>
          <Plus aria-hidden />
          New appointment
        </Button>
      }
    />
  )

  const toolbar = (
    <FilterBar
      searchLabel="Search patients"
      searchPlaceholder="Patient name or appointment ID"
      searchRef={searchRef}
      searchValue={query}
      onSearchChange={(value) => {
        setQuery(value)
        setPage(1)
      }}
      onClearAll={clearFilters}
      results={filtered.length}
    >
      <FilterSelect
        label="Doctor"
        options={doctors.map((name) => ({ value: name, label: name }))}
        value={doctor}
        onValueChange={(value) => {
          setDoctor(value)
          setPage(1)
        }}
      />
      <FilterMultiSelect
        label="Status"
        options={statuses.map((name) => ({ value: name, label: name }))}
        value={status}
        onValueChange={(value) => {
          setStatus(value)
          setPage(1)
        }}
      />
    </FilterBar>
  )

  if (view === 'error') {
    return (
      <ClinicShell active="appointments">
        <Page>
          <StatePage
            icon={<CloudOff />}
            code="Reference 7F3A-91C2"
            title="We couldn't load today's appointments"
            description="Your data is safe. Check your connection and try again."
            actions={<Button onClick={() => setView('loading')}>Try again</Button>}
          />
        </Page>
      </ClinicShell>
    )
  }

  return (
    <ClinicShell active="appointments">
      <ListLayout
        header={header}
        toolbar={toolbar}
        summary={filtered.length > 0 && `${filtered.length} of ${rows.length} appointments`}
        pagination={filtered.length > pageSize && <Pagination page={current} pageCount={pageCount} onPageChange={setPage} />}
      >
        <>
          <Table aria-label={view === 'loading' ? 'Loading appointments' : 'Appointments'} aria-busy={view === 'loading' || undefined}>
            <TableHeader>
              <TableRow>
                <TableHead>Time</TableHead>
                <TableHead>Patient</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Doctor</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {view === 'loading'
                ? <TableLoading colSpan={6} rows={6} label="Loading appointments" />
                : visible.length === 0
                ? (
                    <TableEmpty colSpan={6}>
                      <EmptyState
                        icon={<Search />}
                        title={query ? `No appointments match "${query}"` : 'No appointments match these filters'}
                        description="Check the spelling, or search by appointment ID."
                        action={
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              clearFilters()
                              searchRef.current?.focus()
                            }}
                          >
                            Clear filters
                          </Button>
                        }
                      />
                    </TableEmpty>
                  )
                : visible.map((row) => (
                <TableRow key={row.id}>
                  <TableCell numeric className="text-start">{row.time}</TableCell>
                  <TableCell>
                    <span className="font-medium">{row.patient}</span>
                    <span className="block text-caption text-fg-muted">{row.id} · {row.room}</span>
                  </TableCell>
                  <TableCell>{row.type}</TableCell>
                  <TableCell>{row.doctor}</TableCell>
                  <TableCell>
                    <Badge variant={statusVariant[row.status]}>{row.status}</Badge>
                  </TableCell>
                  <TableCell className="w-12 text-end">
                    {(canCheckIn(row) || canCancel(row)) && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button data-actions={row.id} variant="ghost" size="sm" iconOnly aria-label={`Actions for ${row.patient}`}>
                            <MoreHorizontal aria-hidden />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          {canCheckIn(row) && <DropdownMenuItem onSelect={() => setRowStatus(row, 'Checked in')}>Check in</DropdownMenuItem>}
                          {canCheckIn(row) && canCancel(row) && <DropdownMenuSeparator />}
                          {canCancel(row) && (
                            <DropdownMenuItem variant="danger" onSelect={() => { menuButton.current = document.querySelector<HTMLElement>(`[data-actions="${row.id}"]`); setCancelling(row) }}>
                              Cancel appointment
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </>
      </ListLayout>
      <AlertDialog open={cancelling !== undefined} onOpenChange={(open) => !open && !pending && setCancelling(undefined)}>
        <AlertDialogContent onCloseAutoFocus={(event) => { event.preventDefault(); menuButton.current?.focus() }}>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel appointment?</AlertDialogTitle>
            <AlertDialogDescription>
              <AlertDialogFacts>
                {cancelling?.patient} · {cancelling?.time} · {cancelling?.doctor}
              </AlertDialogFacts>
              The patient will get a cancellation email. <strong>This can't be undone.</strong>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>Keep appointment</AlertDialogCancel>
            <AlertDialogAction variant="danger" loading={pending} onClick={confirmCancel}>
              Cancel appointment
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </ClinicShell>
  )
}

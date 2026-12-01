# List page

Use when people scan, search and act on many records of one kind.

- Put one primary action in the PageHeader and move the rest to secondaryActions.
- Build the page on ListLayout: header, toolbar (search first, then filters), the table as children, then summary and pagination.
- Show a count below the table, and Pagination only when there is more than one page.
- When no row matches, keep the table and put a TableEmpty in its body, with an EmptyState that offers "Clear filters".
- Keep status in a Badge, never in plain coloured text.

`list-page.tsx`:

```tsx
import {
  Badge, Button, EmptyState, Input, InputGroup, InputGroupClear, InputGroupIcon, ListLayout, PageHeader, Pagination,
  SegmentedControl, SegmentedControlItem,
  Table, TableBody, TableCell, TableEmpty, TableHead, TableHeader, TableRow,
} from 'design-system'
import { Plus, Search } from 'lucide-react'
import { useState } from 'react'

const pageSize = 3
const statusVariant = { Booked: 'neutral', 'Checked in': 'primary', Completed: 'success' } as const

const appointments = [
  { id: 'A-1021', time: '08:30', patient: 'Ana Weber', type: 'Check-up', status: 'Booked' },
  { id: 'A-1022', time: '09:00', patient: 'Jonas Keller', type: 'Follow-up', status: 'Checked in' },
  { id: 'A-1023', time: '09:30', patient: 'Mira Schulz', type: 'Vaccination', status: 'Booked' },
  { id: 'A-1024', time: '10:15', patient: 'Tom Richter', type: 'Check-up', status: 'Completed' },
  { id: 'A-1025', time: '10:45', patient: 'Lena Fischer', type: 'Follow-up', status: 'Booked' },
] as const

export default function ListPage() {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')
  const [page, setPage] = useState(1)

  const rows = appointments.filter(
    (row) => (status === 'all' || row.status === status) && row.patient.toLowerCase().includes(query.trim().toLowerCase()),
  )
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize))
  const current = Math.min(page, pageCount)
  const visible = rows.slice((current - 1) * pageSize, current * pageSize)

  function changeQuery(value: string) {
    setQuery(value)
    setPage(1)
  }

  function changeStatus(value: string) {
    setStatus(value)
    setPage(1)
  }

  function clearFilters() {
    changeQuery('')
    changeStatus('all')
  }

  return (
    <ListLayout
      header={
        <PageHeader
          title="Appointments"
          description="Today, Nov 26"
          secondaryActions={[{ label: 'Export', onSelect: () => {} }]}
          actions={<Button><Plus aria-hidden />New appointment</Button>}
        />
      }
      toolbar={
        <>
          <InputGroup>
            <InputGroupIcon><Search /></InputGroupIcon>
            <Input aria-label="Search patients" placeholder="Patient name" value={query} onChange={(e) => changeQuery(e.target.value)} />
            <InputGroupClear aria-label="Clear search" value={query} onClear={() => changeQuery('')} />
          </InputGroup>
          <SegmentedControl aria-label="Status" value={status} onValueChange={changeStatus}>
            <SegmentedControlItem value="all">All</SegmentedControlItem>
            <SegmentedControlItem value="Booked">Booked</SegmentedControlItem>
            <SegmentedControlItem value="Checked in">Checked in</SegmentedControlItem>
            <SegmentedControlItem value="Completed">Completed</SegmentedControlItem>
          </SegmentedControl>
        </>
      }
      summary={rows.length > 0 && `${rows.length} of ${appointments.length} appointments`}
      pagination={rows.length > 0 && pageCount > 1 && <Pagination page={current} pageCount={pageCount} onPageChange={setPage} />}
    >
      <Table aria-label="Appointments">
        <TableHeader>
          <TableRow>
            <TableHead>Time</TableHead>
            <TableHead>Patient</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 ? (
            <TableEmpty colSpan={4}>
              <EmptyState
                icon={<Search />}
                title="No appointments match these filters"
                description="Check the spelling, or clear the filters."
                action={<Button size="sm" variant="outline" onClick={clearFilters}>Clear filters</Button>}
              />
            </TableEmpty>
          ) : visible.map((row) => (
            <TableRow key={row.id}>
              <TableCell numeric className="text-left">{row.time}</TableCell>
              <TableCell><span className="font-medium">{row.patient}</span></TableCell>
              <TableCell>{row.type}</TableCell>
              <TableCell><Badge variant={statusVariant[row.status]}>{row.status}</Badge></TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </ListLayout>
  )
}
```

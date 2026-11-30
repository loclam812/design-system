import {
  Button, Checkbox, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableToolbar,
} from 'design-system'
import { MoreHorizontal } from 'lucide-react'
import { useRef, useState } from 'react'

const ROWS = [
  { id: 1, time: '08:30', patient: 'Ana Weber', type: 'Check-up', doctor: 'Dr. Hahn', status: 'Confirmed' },
  { id: 2, time: '09:00', patient: 'Jonas Keller', type: 'Follow-up', doctor: 'Dr. Hahn', status: 'Waiting' },
  { id: 3, time: '09:30', patient: 'Mira Schulz', type: 'Vaccination', doctor: 'Dr. Okafor', status: 'Confirmed' },
  { id: 4, time: '10:15', patient: 'Paul Brandt', type: 'Lab results', doctor: 'Dr. Okafor', status: 'Cancelled' },
  { id: 5, time: '11:00', patient: 'Lena Fischer', type: 'Check-up', doctor: 'Dr. Hahn', status: 'Confirmed' },
  { id: 6, time: '11:45', patient: 'Omar Haddad', type: 'Consultation', doctor: 'Dr. Okafor', status: 'Waiting' },
]

export default function SelectSortBulk() {
  const [sort, setSort] = useState<'ascending' | 'descending'>('ascending')
  const [selected, setSelected] = useState<number[]>([])
  const selectAll = useRef<HTMLButtonElement>(null)
  const clearSelection = () => {
    setSelected([])
    selectAll.current?.focus()
  }
  const rows = sort === 'ascending' ? ROWS : [...ROWS].reverse()
  const all = selected.length === ROWS.length
  return (
    <div className="flex flex-col gap-2">
      <TableToolbar
        selectedCount={selected.length}
        bulkActions={
          <>
            <Button size="sm" variant="outline">Reschedule</Button>
            <Button size="sm" variant="outline" onClick={clearSelection}>Clear selection</Button>
          </>
        }
      >
        <span className="mr-auto">{ROWS.length} appointments today</span>
        <Button size="sm" variant="outline">Filter</Button>
      </TableToolbar>
      <Table aria-label="Appointments" stickyHeader maxHeight={300}>
        <TableHeader>
          <TableRow>
            <TableHead className="w-10 pr-0">
              <Checkbox
                ref={selectAll}
                aria-label="Select all rows"
                checked={all ? true : selected.length ? 'indeterminate' : false}
                onCheckedChange={(v) => setSelected(v === true ? ROWS.map((r) => r.id) : [])}
              />
            </TableHead>
            <TableHead sort={sort} onSort={() => setSort(sort === 'ascending' ? 'descending' : 'ascending')}>Time</TableHead>
            <TableHead>Patient</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Doctor</TableHead>
            <TableHead>Status</TableHead>
            <TableHead><span className="sr-only">Actions</span></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.id} selected={selected.includes(row.id)}>
              <TableCell className="w-10 pr-0">
                <Checkbox
                  aria-label={`Select ${row.patient}`}
                  checked={selected.includes(row.id)}
                  onCheckedChange={(v) => setSelected((s) => (v === true ? [...s, row.id] : s.filter((i) => i !== row.id)))}
                />
              </TableCell>
              <TableCell numeric className="text-left">{row.time}</TableCell>
              <TableCell>{row.patient}</TableCell>
              <TableCell>{row.type}</TableCell>
              <TableCell>{row.doctor}</TableCell>
              <TableCell>{row.status}</TableCell>
              <TableCell className="w-12">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm" iconOnly aria-label={`More options for ${row.patient}`}><MoreHorizontal /></Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem>Open record</DropdownMenuItem>
                    <DropdownMenuItem>Reschedule</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

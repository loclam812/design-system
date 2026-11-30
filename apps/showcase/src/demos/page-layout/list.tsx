import {
  Button, Input, InputGroup, InputGroupIcon, ListLayout, PageHeader, Pagination, SegmentedControl, SegmentedControlItem,
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from 'design-system'
import { Plus, Search } from 'lucide-react'
import { useState } from 'react'

const rows = [
  ['08:30', 'Ana Weber', 'Check-up'],
  ['09:00', 'Jonas Keller', 'Follow-up'],
  ['09:30', 'Mira Schulz', 'Vaccination'],
]

export default function List() {
  const [page, setPage] = useState(1)
  return (
    <ListLayout
      header={<PageHeader headingLevel={3} title="Appointments" description="Today, Nov 26" actions={<Button><Plus aria-hidden />New appointment</Button>} />}
      toolbar={
        <>
          <InputGroup>
            <InputGroupIcon><Search /></InputGroupIcon>
            <Input aria-label="Search patients" placeholder="Patient name" />
          </InputGroup>
          <SegmentedControl aria-label="Status" defaultValue="all">
            <SegmentedControlItem value="all">All</SegmentedControlItem>
            <SegmentedControlItem value="booked">Booked</SegmentedControlItem>
            <SegmentedControlItem value="done">Done</SegmentedControlItem>
          </SegmentedControl>
        </>
      }
      summary="3 of 24 appointments"
      pagination={<Pagination page={page} pageCount={8} onPageChange={setPage} />}
    >
      <Table aria-label="Appointments">
        <TableHeader>
          <TableRow><TableHead>Time</TableHead><TableHead>Patient</TableHead><TableHead>Type</TableHead></TableRow>
        </TableHeader>
        <TableBody>
          {rows.map(([time, patient, type]) => (
            <TableRow key={time}><TableCell numeric className="text-left">{time}</TableCell><TableCell>{patient}</TableCell><TableCell>{type}</TableCell></TableRow>
          ))}
        </TableBody>
      </Table>
    </ListLayout>
  )
}

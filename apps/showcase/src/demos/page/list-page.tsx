import { Button, Page, PageHeader, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from 'design-system'
import { Plus } from 'lucide-react'

const rows = [
  ['08:30', 'Ana Weber', 'Check-up'],
  ['09:00', 'Jonas Keller', 'Follow-up'],
  ['09:30', 'Mira Schulz', 'Vaccination'],
]

export default function ListPage() {
  return (
    <Page>
      <PageHeader
        headingLevel={3}
        title="Appointments"
        description="Today, Nov 24"
        secondaryActions={[{ label: 'Export', onSelect: () => {} }]}
        actions={<Button><Plus />New appointment</Button>}
      />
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
    </Page>
  )
}

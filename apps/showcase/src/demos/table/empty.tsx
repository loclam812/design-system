import { Button, EmptyState, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from 'design-system'

export default function Empty() {
  return (
    <Table aria-label="Appointments">
      <TableHeader>
        <TableRow>
          <TableHead>Time</TableHead>
          <TableHead>Patient</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell colSpan={3} className="h-auto p-0">
            <EmptyState className="border-0" title="No appointments match" description="Check the spelling, or search by insurance number." action={<Button size="sm" variant="outline">Clear search</Button>} />
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  )
}

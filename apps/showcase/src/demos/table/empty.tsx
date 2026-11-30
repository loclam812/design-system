import { Button, EmptyState, Table, TableBody, TableEmpty, TableHead, TableHeader, TableRow } from 'design-system'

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
        <TableEmpty colSpan={3}>
          <EmptyState title="No appointments match" description="Check the spelling, or search by insurance number." action={<Button size="sm" variant="outline">Clear search</Button>} />
        </TableEmpty>
      </TableBody>
    </Table>
  )
}

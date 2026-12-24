import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from 'baseplate-ui'

export default function OpenRow() {
  return (
    <Table aria-label="Open referral">
      <TableHeader>
        <TableRow>
          <TableHead>Patient</TableHead>
          <TableHead>Referred to</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow selected>
          <TableCell>Ana Weber</TableCell>
          <TableCell>Cardiology</TableCell>
          <TableCell>Sent</TableCell>
        </TableRow>
        <TableRow>
          <TableCell>Jonas Keller</TableCell>
          <TableCell>Radiology</TableCell>
          <TableCell>Draft</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  )
}

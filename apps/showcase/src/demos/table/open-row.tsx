import { Link, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from 'baseplate-ui'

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
          <TableCell><Link href="#referral-ana-weber">Ana Weber</Link></TableCell>
          <TableCell>Cardiology</TableCell>
          <TableCell>Sent</TableCell>
        </TableRow>
        <TableRow>
          <TableCell><Link href="#referral-jonas-keller">Jonas Keller</Link></TableCell>
          <TableCell>Radiology</TableCell>
          <TableCell>Draft</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  )
}

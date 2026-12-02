import { Table, TableBody, TableHead, TableHeader, TableLoading, TableRow } from 'design-system'

export default function Loading() {
  return (
    <Table aria-label="Orders">
      <TableHeader>
        <TableRow>
          <TableHead>Order</TableHead>
          <TableHead>Customer</TableHead>
          <TableHead numeric>Total</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableLoading colSpan={4} rows={5} label="Loading orders" />
      </TableBody>
    </Table>
  )
}

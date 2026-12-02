import { Table, TableBody, TableCell, TableDetailRow, TableExpandCell, TableHead, TableHeader, TableRow } from 'design-system'
import { Fragment, useState } from 'react'

const orders = [
  { id: 'ORD-1021', customer: 'Ana Weber', total: '€ 84.00', lines: [['2 × Linen shirt', '€ 58.00'], ['1 × Belt', '€ 26.00']] },
  { id: 'ORD-1022', customer: 'Jonas Keller', total: '€ 129.50', lines: [['1 × Leather bag', '€ 129.50']] },
  { id: 'ORD-1023', customer: 'Mira Schulz', total: '€ 42.90', lines: [['3 × Socks', '€ 17.90'], ['1 × Scarf', '€ 25.00']] },
]

export default function Expandable() {
  const [open, setOpen] = useState(['ORD-1021'])
  return (
    <Table aria-label="Orders">
      <TableHeader>
        <TableRow>
          <TableHead><span className="sr-only">Line items</span></TableHead>
          <TableHead>Order</TableHead>
          <TableHead>Customer</TableHead>
          <TableHead numeric>Total</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {orders.map((order) => {
          const expanded = open.includes(order.id)
          return (
            <Fragment key={order.id}>
              <TableRow>
                <TableExpandCell
                  label={`Line items of ${order.id}`}
                  expanded={expanded}
                  onExpandedChange={(next) => setOpen((all) => (next ? [...all, order.id] : all.filter((id) => id !== order.id)))}
                  controls={`${order.id}-lines`}
                />
                <TableCell>{order.id}</TableCell>
                <TableCell><span className="font-medium">{order.customer}</span></TableCell>
                <TableCell numeric>{order.total}</TableCell>
              </TableRow>
              <TableDetailRow id={`${order.id}-lines`} open={expanded} colSpan={4}>
                <ul className="grid max-w-sm gap-1 text-small">
                  {order.lines.map(([line, amount]) => (
                    <li key={line} className="flex justify-between gap-4"><span>{line}</span><span className="tabular-nums">{amount}</span></li>
                  ))}
                </ul>
              </TableDetailRow>
            </Fragment>
          )
        })}
      </TableBody>
    </Table>
  )
}

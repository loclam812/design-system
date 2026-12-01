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
const statusVariant = { Pending: 'neutral', Shipped: 'primary', Delivered: 'success' } as const

const orders = [
  { id: 'ORD-1021', total: '€ 84.00', customer: 'Ana Weber', items: '2 items', status: 'Pending' },
  { id: 'ORD-1022', total: '€ 129.50', customer: 'Jonas Keller', items: '1 item', status: 'Shipped' },
  { id: 'ORD-1023', total: '€ 42.90', customer: 'Mira Schulz', items: '3 items', status: 'Pending' },
  { id: 'ORD-1024', total: '€ 310.00', customer: 'Tom Richter', items: '5 items', status: 'Delivered' },
  { id: 'ORD-1025', total: '€ 18.40', customer: 'Lena Fischer', items: '1 item', status: 'Pending' },
] as const

export default function ListPage() {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')
  const [page, setPage] = useState(1)

  const rows = orders.filter(
    (row) => (status === 'all' || row.status === status) && row.customer.toLowerCase().includes(query.trim().toLowerCase()),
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
          title="Orders"
          description="Open orders this week"
          secondaryActions={[{ label: 'Export', onSelect: () => {} }]}
          actions={<Button><Plus aria-hidden />New order</Button>}
        />
      }
      toolbar={
        <>
          <InputGroup>
            <InputGroupIcon><Search /></InputGroupIcon>
            <Input aria-label="Search customers" placeholder="Customer name" value={query} onChange={(e) => changeQuery(e.target.value)} />
            <InputGroupClear aria-label="Clear search" value={query} onClear={() => changeQuery('')} />
          </InputGroup>
          <SegmentedControl aria-label="Status" value={status} onValueChange={changeStatus}>
            <SegmentedControlItem value="all">All</SegmentedControlItem>
            <SegmentedControlItem value="Pending">Pending</SegmentedControlItem>
            <SegmentedControlItem value="Shipped">Shipped</SegmentedControlItem>
            <SegmentedControlItem value="Delivered">Delivered</SegmentedControlItem>
          </SegmentedControl>
        </>
      }
      summary={rows.length > 0 && `${rows.length} of ${orders.length} orders`}
      pagination={rows.length > 0 && pageCount > 1 && <Pagination page={current} pageCount={pageCount} onPageChange={setPage} />}
    >
      <Table aria-label="Orders">
        <TableHeader>
          <TableRow>
            <TableHead>Order</TableHead>
            <TableHead>Customer</TableHead>
            <TableHead>Items</TableHead>
            <TableHead numeric>Total</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 ? (
            <TableEmpty colSpan={5}>
              <EmptyState
                icon={<Search />}
                title="No orders match these filters"
                description="Check the spelling, or clear the filters."
                action={<Button size="sm" variant="outline" onClick={clearFilters}>Clear filters</Button>}
              />
            </TableEmpty>
          ) : visible.map((row) => (
            <TableRow key={row.id}>
              <TableCell>{row.id}</TableCell>
              <TableCell><span className="font-medium">{row.customer}</span></TableCell>
              <TableCell>{row.items}</TableCell>
              <TableCell numeric>{row.total}</TableCell>
              <TableCell><Badge variant={statusVariant[row.status]}>{row.status}</Badge></TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </ListLayout>
  )
}
```

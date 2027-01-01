# List page

Use when people scan, search and act on many records of one kind.

- Put one primary action in the PageHeader and move the rest to secondaryActions.
- Build the page on ListLayout: header, toolbar (search first, then filters), the table as children, then summary and pagination.
- Open a record through one Link per row, on the cell that names it; the rest of the row does nothing when clicked.
- Show a count below the table, and Pagination only when there is more than one page.
- When no row matches, keep the table and put a TableEmpty in its body, with an EmptyState that offers "Clear filters" and moves focus to the search.
- Keep status in a Badge, never in plain coloured text.

`list-page.tsx`:

```tsx
import {
  Badge, Button, Dialog, DialogBody, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, EmptyState, FilterBar, FilterDateRange, FilterMultiSelect, FilterSelect, Link, ListLayout, PageHeader, Pagination,
  Table, TableBody, TableCell, TableDetailRow, TableEmpty, TableExpandCell, TableHead, TableHeader, TableRow, toast, toLocalDateString,
} from 'baseplate-ui'
import { Plus, Search } from 'lucide-react'
import { Fragment, useRef, useState } from 'react'

const pageSize = 3
const statusVariant = { Pending: 'neutral', Shipped: 'primary', Delivered: 'success' } as const
const statuses = ['Pending', 'Shipped', 'Delivered'].map((name) => ({ value: name, label: name }))
const categories = ['Shoes', 'Bags', 'Accessories'].map((name) => ({ value: name, label: name }))

const orders = [
  { id: 'ORD-1021', total: '€ 84.00', customer: 'Ana Weber', category: 'Shoes', placed: '2026-11-03', status: 'Pending', lines: [['1 × Canvas sneakers', '€ 64.00'], ['2 × Insoles', '€ 20.00']] },
  { id: 'ORD-1022', total: '€ 129.50', customer: 'Jonas Keller', category: 'Bags', placed: '2026-11-09', status: 'Shipped', lines: [['1 × Leather backpack', '€ 129.50']] },
  { id: 'ORD-1023', total: '€ 42.90', customer: 'Mira Schulz', category: 'Accessories', placed: '2026-11-14', status: 'Pending', lines: [['1 × Wool scarf', '€ 29.90'], ['1 × Gloves', '€ 13.00']] },
  { id: 'ORD-1024', total: '€ 310.00', customer: 'Tom Richter', category: 'Shoes', placed: '2026-11-21', status: 'Delivered', lines: [['2 × Running shoes', '€ 310.00']] },
  { id: 'ORD-1025', total: '€ 18.40', customer: 'Lena Fischer', category: 'Accessories', placed: '2026-11-28', status: 'Pending', lines: [['4 × Shoelaces', '€ 18.40']] },
] as const

const parseDay = (value: string | null) => {
  const [year, month, day] = (value ?? '').split('-').map(Number)
  return year && month && day ? new Date(year, month - 1, day) : undefined
}

const newProducts = [
  { code: 'SHO-201', name: 'Canvas sneakers, white', price: '€ 64.00' },
  { code: 'BAG-114', name: 'Leather backpack, brown', price: '€ 129.50' },
  { code: 'ACC-032', name: 'Wool scarf, grey', price: '€ 29.90' },
]

function ImportProducts() {
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState(false)

  function save() {
    setPending(true)
    setTimeout(() => {
      setPending(false)
      setOpen(false)
      toast.success(`${newProducts.length} products imported`)
    }, 1500)
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !pending && setOpen(next)}>
      <DialogTrigger asChild><Button variant="outline">Import products</Button></DialogTrigger>
      <DialogContent size="full">
        <DialogHeader>
          <DialogTitle>Import products</DialogTitle>
          <DialogDescription>Check the rows before they are added.</DialogDescription>
        </DialogHeader>
        <DialogBody>
          <Table aria-label="New products">
            <TableHeader>
              <TableRow>
                <TableHead>Code</TableHead>
                <TableHead>Product</TableHead>
                <TableHead numeric>Price</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {newProducts.map((product) => (
                <TableRow key={product.code}>
                  <TableCell>{product.code}</TableCell>
                  <TableCell><span className="font-medium">{product.name}</span></TableCell>
                  <TableCell numeric>{product.price}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </DialogBody>
        <DialogFooter>
          <DialogClose asChild><Button variant="outline" disabled={pending}>Cancel</Button></DialogClose>
          <Button loading={pending} onClick={save}>Import</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function useUrlFilters() {
  const [params, setParams] = useState(() => new URLSearchParams(window.location.search))
  function update(changes: Record<string, string | string[] | undefined>) {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries(changes)) {
      next.delete(key)
      for (const item of [value ?? []].flat()) if (item) next.append(key, item)
    }
    history.replaceState(null, '', `${window.location.pathname}${next.size > 0 ? `?${next}` : ''}${window.location.hash}`)
    setParams(next)
  }
  return [params, update] as const
}

export default function ListPage() {
  const [params, update] = useUrlFilters()
  const [page, setPage] = useState(1)
  const [opened, setOpened] = useState<string[]>([])
  const searchRef = useRef<HTMLInputElement>(null)
  const query = params.get('q') ?? ''
  const status = params.get('status') ?? undefined
  const category = params.getAll('category')
  const from = parseDay(params.get('start'))
  const to = parseDay(params.get('end'))

  const rows = orders.filter((row) => {
    const placed = parseDay(row.placed)!
    return (
      (status === undefined || row.status === status) &&
      (category.length === 0 || category.includes(row.category)) &&
      (!from || placed >= from) &&
      (!to || placed <= to) &&
      row.customer.toLowerCase().includes(query.trim().toLowerCase())
    )
  })
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize))
  const current = Math.min(page, pageCount)
  const visible = rows.slice((current - 1) * pageSize, current * pageSize)

  function change(changes: Parameters<typeof update>[0]) {
    update(changes)
    setPage(1)
  }

  const clearFilters = () => change({ q: undefined, status: undefined, category: undefined, start: undefined, end: undefined })

  return (
    <ListLayout
      header={
        <PageHeader
          title="Orders"
          description="Orders this month"
          secondaryActions={[{ label: 'Export', onSelect: () => {} }]}
          actions={<>
            <ImportProducts />
            <Button><Plus aria-hidden />New order</Button>
          </>}
        />
      }
      toolbar={
        <FilterBar
          searchLabel="Search customers"
          searchPlaceholder="Customer name"
          searchRef={searchRef}
          searchValue={query}
          onSearchChange={(value) => change({ q: value })}
          onClearAll={clearFilters}
          results={rows.length}
        >
          <FilterSelect label="Status" options={statuses} value={status} onValueChange={(value) => change({ status: value })} />
          <FilterMultiSelect label="Category" options={categories} value={category} onValueChange={(value) => change({ category: value })} />
          <FilterDateRange
            label="Order date"
            value={from ? { from, to } : undefined}
            onValueChange={(range) => change({ start: range?.from && toLocalDateString(range.from), end: range?.to && toLocalDateString(range.to) })}
          />
        </FilterBar>
      }
      summary={rows.length > 0 && `${rows.length} of ${orders.length} orders`}
      pagination={rows.length > pageSize && <Pagination page={current} pageCount={pageCount} onPageChange={setPage} />}
    >
      <Table aria-label="Orders">
        <TableHeader>
          <TableRow>
            <TableHead><span className="sr-only">Line items</span></TableHead>
            <TableHead>Order</TableHead>
            <TableHead>Customer</TableHead>
            <TableHead>Category</TableHead>
            <TableHead numeric>Total</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 ? (
            <TableEmpty colSpan={6}>
              <EmptyState
                icon={<Search />}
                title="No orders match these filters"
                description="Check the spelling, or clear the filters."
                action={<Button size="sm" variant="outline" onClick={() => {
                  clearFilters()
                  searchRef.current?.focus()
                }}>Clear filters</Button>}
              />
            </TableEmpty>
          ) : visible.map((row) => {
            const open = opened.includes(row.id)
            return (
              <Fragment key={row.id}>
                <TableRow>
                  <TableExpandCell
                    label={`Line items of ${row.id}`}
                    expanded={open}
                    onExpandedChange={(next) => setOpened((all) => (next ? [...all, row.id] : all.filter((id) => id !== row.id)))}
                    controls={`${row.id}-lines`}
                  />
                  <TableCell><Link href={`#${row.id}`}>{row.id}</Link></TableCell>
                  <TableCell>{row.customer}</TableCell>
                  <TableCell>{row.category}</TableCell>
                  <TableCell numeric>{row.total}</TableCell>
                  <TableCell><Badge variant={statusVariant[row.status]}>{row.status}</Badge></TableCell>
                </TableRow>
                <TableDetailRow id={`${row.id}-lines`} open={open} colSpan={6}>
                  <ul className="grid max-w-sm gap-1 text-small">
                    {row.lines.map(([line, amount]) => (
                      <li key={line} className="flex justify-between gap-4"><span>{line}</span><span className="tabular-nums">{amount}</span></li>
                    ))}
                  </ul>
                </TableDetailRow>
              </Fragment>
            )
          })}
        </TableBody>
      </Table>
    </ListLayout>
  )
}
```

import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { EmptyState } from '../empty-state/empty-state.js'
import { useState } from 'react'
import {
  Table, TableBody, TableCell, TableDetailRow, TableEmpty, TableExpandCell, TableHead, TableHeader, TableLoading, TableRow, TableSelectCell, TableSelectHead,
  TableToolbar,
} from './table.js'
import { DirectionProvider } from '../../lib/direction.js'

describe('TableHead', () => {
  it('right-aligns a numeric column header to match its cells', () => {
    render(<table><thead><tr><TableHead numeric>Total</TableHead></tr></thead></table>)
    expect(screen.getByRole('columnheader', { name: 'Total' })).toHaveClass('text-end')
    expect(screen.getByRole('columnheader', { name: 'Total' })).not.toHaveClass('text-start')
  })

  it('renders a sort button and sets aria-sort on the th', async () => {
    const onSort = vi.fn()
    const { rerender } = render(
      <Table aria-label="Test"><TableHeader><TableRow><TableHead sort="ascending" onSort={onSort}>Time</TableHead></TableRow></TableHeader></Table>,
    )
    expect(screen.getByRole('columnheader', { name: 'Time' })).toHaveAttribute('aria-sort', 'ascending')
    await userEvent.click(screen.getByRole('button', { name: 'Time' }))
    expect(onSort).toHaveBeenCalledTimes(1)
    rerender(
      <Table aria-label="Test"><TableHeader><TableRow><TableHead sort="descending" onSort={onSort}>Time</TableHead></TableRow></TableHeader></Table>,
    )
    expect(screen.getByRole('columnheader')).toHaveAttribute('aria-sort', 'descending')
  })

  it('renders plain text without a button when there is no onSort', () => {
    render(<Table aria-label="Test"><TableHeader><TableRow><TableHead sort="ascending">Time</TableHead></TableRow></TableHeader></Table>)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(screen.getByRole('columnheader')).toHaveAttribute('aria-sort', 'ascending')
  })

  it('has no button and no aria-sort when not sortable', () => {
    render(<Table aria-label="Test"><TableHeader><TableRow><TableHead>Patient</TableHead></TableRow></TableHeader></Table>)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(screen.getByRole('columnheader')).not.toHaveAttribute('aria-sort')
  })

  it('marks a sortable but unsorted column as aria-sort none', () => {
    render(<Table aria-label="Test"><TableHeader><TableRow><TableHead sort={false} onSort={() => {}}>Time</TableHead></TableRow></TableHeader></Table>)
    expect(screen.getByRole('columnheader')).toHaveAttribute('aria-sort', 'none')
  })
})

describe('TableRow and TableCell', () => {
  it('marks a selected row', () => {
    render(<Table aria-label="Test"><TableBody><TableRow selected><TableCell>Ana</TableCell></TableRow></TableBody></Table>)
    const row = screen.getByRole('row')
    expect(row).toHaveAttribute('data-state', 'selected')
    expect(row).toHaveAttribute('aria-selected', 'true')
    expect(row.className).toContain('bg-primary-soft')
  })

  it('uses tabular numbers for numeric cells', () => {
    render(<Table aria-label="Test"><TableBody><TableRow><TableCell numeric>42</TableCell></TableRow></TableBody></Table>)
    expect(screen.getByRole('cell')).toHaveClass('tabular-nums')
  })
})

describe('Table', () => {
  it('scrolls horizontally and can pin the header with a max height', () => {
    render(<Table aria-label="Test" stickyHeader maxHeight={300} data-testid="wrap"><TableBody /></Table>)
    expect(screen.getByTestId('wrap')).toHaveClass('overflow-auto')
    expect(screen.getByTestId('wrap')).toHaveStyle({ maxHeight: '300px' })
    expect(screen.getByRole('table')).toBeInTheDocument()
  })

  it('is a focusable named region so it scrolls with the keyboard', async () => {
    render(<Table aria-label="Appointments"><TableBody /></Table>)
    const region = screen.getByRole('region', { name: 'Appointments' })
    await userEvent.tab()
    expect(region).toHaveFocus()
  })

  it('gives the table the name of its region, from a label or another element', () => {
    render(
      <>
        <h2 id="orders-title">Orders</h2>
        <Table aria-label="Appointments"><TableBody /></Table>
        <Table aria-labelledby="orders-title"><TableBody /></Table>
      </>,
    )
    expect(screen.getByRole('table', { name: 'Appointments' })).toBeInTheDocument()
    expect(screen.getByRole('table', { name: 'Orders' })).toBeInTheDocument()
  })
})

describe('TableToolbar', () => {
  it('swaps to bulk actions without changing its height class', () => {
    const { rerender } = render(
      <TableToolbar selectedCount={0} bulkActions={<button>Cancel</button>}>7 appointments</TableToolbar>,
    )
    const bar = document.querySelector('[data-slot="table-toolbar"]') as HTMLElement
    const heightClasses = bar.className.split(' ').filter((c) => c.includes('min-h'))
    expect(screen.getByText('7 appointments')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Cancel' })).not.toBeInTheDocument()

    rerender(<TableToolbar selectedCount={2} bulkActions={<button>Cancel</button>}>7 appointments</TableToolbar>)
    expect(screen.getAllByText('2 selected').length).toBeGreaterThan(0)
    expect(screen.getByRole('button', { name: 'Cancel' }).closest('[aria-live]')).toBeNull()
    expect(screen.queryByText('7 appointments')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeInTheDocument()
    expect(heightClasses).toEqual(['min-h-[calc(var(--control-h)+6px)]'])
    expect(document.querySelector('[data-slot="table-toolbar"]')!.className.split(' ').filter((c) => c.includes('min-h'))).toEqual(heightClasses)
  })
})

describe('Table scroll container', () => {
  it('is a positioned box, so visually hidden header text cannot widen the page', () => {
    render(<Table aria-label="Appointments"><TableHeader><TableRow><TableHead>Time</TableHead></TableRow></TableHeader></Table>)
    expect(screen.getByRole('region', { name: 'Appointments' })).toHaveClass('relative')
  })
})

describe('TableEmpty', () => {
  it('spans every column and shows a borderless EmptyState while the headers stay', () => {
    render(
      <Table aria-label="Appointments">
        <TableHeader><TableRow><TableHead>Time</TableHead><TableHead>Patient</TableHead></TableRow></TableHeader>
        <TableBody>
          <TableEmpty colSpan={2}><EmptyState title="No appointments match" /></TableEmpty>
        </TableBody>
      </Table>,
    )
    expect(screen.getByRole('columnheader', { name: 'Time' })).toBeInTheDocument()
    const cell = screen.getByRole('cell')
    expect(cell).toHaveAttribute('colspan', '2')
    expect(cell).toHaveClass('p-0', '[&_[data-slot=empty-state]]:border-0')
  })
})

describe('TableSelectHead and TableSelectCell', () => {
  function Selection({ onCheckedChange = vi.fn(), onRowChange = vi.fn() }) {
    return (
      <Table aria-label="Appointments">
        <TableHeader><TableRow><TableSelectHead checked="indeterminate" onCheckedChange={onCheckedChange} /><TableHead>Patient</TableHead></TableRow></TableHeader>
        <TableBody>
          <TableRow><TableSelectCell label="Select Anna Weber" checked onCheckedChange={onRowChange} /><TableCell>Anna Weber</TableCell></TableRow>
        </TableBody>
      </Table>
    )
  }

  it('renders labelled checkboxes in a narrow first column', () => {
    render(<Selection />)
    const all = screen.getByRole('checkbox', { name: 'Select all rows' })
    expect(all).toHaveAttribute('data-state', 'indeterminate')
    expect(all.closest('th')).toHaveClass('w-10', 'pe-0')
    const row = screen.getByRole('checkbox', { name: 'Select Anna Weber' })
    expect(row).toBeChecked()
    expect(row.closest('td')).toHaveClass('w-10', 'pe-0')
  })

  it('reports changes and leaves the selection state to the product', async () => {
    const onCheckedChange = vi.fn()
    const onRowChange = vi.fn()
    render(<Selection onCheckedChange={onCheckedChange} onRowChange={onRowChange} />)
    await userEvent.click(screen.getByRole('checkbox', { name: 'Select all rows' }))
    await userEvent.click(screen.getByRole('checkbox', { name: 'Select Anna Weber' }))
    expect(onCheckedChange).toHaveBeenCalledWith(true)
    expect(onRowChange).toHaveBeenCalledWith(false)
  })

  it('lets the product rename the select-all label', () => {
    render(<Table aria-label="T"><TableHeader><TableRow><TableSelectHead label="Alle Zeilen auswählen" checked={false} /></TableRow></TableHeader></Table>)
    expect(screen.getByRole('checkbox', { name: 'Alle Zeilen auswählen' })).toBeInTheDocument()
  })

  it('shows skeleton rows in place of the body while the data loads, and says so', () => {
    render(
      <Table aria-label="Orders">
        <TableHeader><TableRow><TableHead>Order</TableHead><TableHead>Customer</TableHead><TableHead>Total</TableHead></TableRow></TableHeader>
        <TableBody><TableLoading colSpan={3} rows={4} label="Loading orders" /></TableBody>
      </Table>,
    )
    expect(screen.getByRole('status')).toHaveTextContent('Loading orders')
    const rows = document.querySelectorAll('[data-slot=table-loading]')
    expect(rows).toHaveLength(4)
    expect(rows[0]!.querySelectorAll('td')).toHaveLength(3)
    expect(rows[0]!.querySelectorAll('[data-slot=skeleton]')).toHaveLength(3)
  })
})

describe('TableExpandCell and TableDetailRow', () => {
  function Orders() {
    const [open, setOpen] = useState(false)
    return (
      <Table aria-label="Orders">
        <TableBody>
          <TableRow>
            <TableExpandCell label="Line items of ORD-1021" expanded={open} onExpandedChange={setOpen} controls="ord-1021-items" />
            <TableCell>ORD-1021</TableCell>
            <TableCell numeric>84.00</TableCell>
          </TableRow>
          <TableDetailRow id="ord-1021-items" open={open} colSpan={3}>2 × Linen shirt</TableDetailRow>
        </TableBody>
      </Table>
    )
  }

  it('opens a detail row under the row that spans every column, and closes it', async () => {
    const user = userEvent.setup()
    render(<Orders />)
    const toggle = screen.getByRole('button', { name: 'Line items of ORD-1021' })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(toggle).toHaveAttribute('aria-controls', 'ord-1021-items')
    const detail = document.getElementById('ord-1021-items')!
    expect(detail).not.toBeVisible()
    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(detail).toBeVisible()
    expect(detail.querySelector('td')).toHaveAttribute('colspan', '3')
    expect(detail).toHaveTextContent('2 × Linen shirt')
    toggle.focus()
    await user.keyboard('{Enter}')
    expect(detail).not.toBeVisible()
  })

  it('fades the detail in and turns the chevron', async () => {
    const user = userEvent.setup()
    render(<Orders />)
    expect(document.querySelector('[data-slot=table-detail] td')).toHaveClass('animate-float-in')
    const chevron = screen.getByRole('button').querySelector('svg')!
    expect(chevron).not.toHaveClass('rotate-90')
    await user.click(screen.getByRole('button'))
    expect(chevron).toHaveClass('rotate-90')
  })
})

describe('TableToolbar labels', () => {
  it('writes the selected count from a German label', () => {
    render(<TableToolbar selectedCount={2} bulkActions={<button>Abbrechen</button>} labels={{ selected: (count) => `${count} ausgewählt` }} />)
    expect(screen.getAllByText('2 ausgewählt')).toHaveLength(2)
  })
})

describe('TableExpandCell in right-to-left', () => {
  it('mirrors the closed chevron and keeps the open one pointing down', () => {
    const cell = (expanded: boolean) => (
      <DirectionProvider dir="rtl">
        <div dir="rtl">
          <Table aria-label="Orders">
            <TableBody>
              <TableRow>
                <TableExpandCell label="Line items" expanded={expanded} onExpandedChange={() => {}} controls="items" />
              </TableRow>
            </TableBody>
          </Table>
        </div>
      </DirectionProvider>
    )
    const { rerender } = render(cell(false))
    expect(screen.getByRole('button', { name: 'Line items' }).querySelector('svg')).toHaveClass('rtl:rotate-180')
    rerender(cell(true))
    expect(screen.getByRole('button', { name: 'Line items' }).querySelector('svg')).not.toHaveClass('rtl:rotate-180')
  })
})

describe('TableToolbar announcement', () => {
  it('announces the selected count in a polite live region that stays mounted', () => {
    const { rerender } = render(<TableToolbar selectedCount={0}>7 appointments</TableToolbar>)
    const region = document.querySelector('[data-slot="table-toolbar"] [aria-live="polite"]')!
    expect(region).toBeEmptyDOMElement()
    rerender(<TableToolbar selectedCount={2}>7 appointments</TableToolbar>)
    expect(document.querySelector('[data-slot="table-toolbar"] [aria-live="polite"]')).toBe(region)
    expect(region).toHaveTextContent('2 selected')
  })
})

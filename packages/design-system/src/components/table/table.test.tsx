import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableToolbar } from './table.js'

describe('TableHead', () => {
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

import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HeatMap } from './heat-map.js'

const rows = ['Mon', 'Tue']
const columns = ['8', '10', '12']
const week = [{ values: [[0, 3, 6], [9, 14, null]] }]
const two = [
  { name: 'This week', values: [[0, 3, 6], [9, 14, 2]] },
  { name: 'Last week', values: [[1, 1, 1], [2, 9, 1]] },
]

const plot = () => screen.getByRole('group', { name: /^Visits/ })
const cells = () => [...document.querySelectorAll<HTMLElement>('[data-slot=heat-cell]')]
const cell = (row: number, column: number, map = 0) => document.querySelectorAll<HTMLElement>(`[data-cell="${row},${column}"]`)[map]!
const readout = () => screen.queryByRole('tooltip')
const legend = () => within(screen.getByRole('list', { name: 'Legend' })).getAllByRole('listitem').map((item) => item.textContent)

describe('HeatMap', () => {
  it('names the group with the highest and lowest cell and how many have no data', () => {
    render(<HeatMap title="Visits" rows={rows} columns={columns} maps={week} />)
    expect(plot()).toHaveAccessibleName('Visits: highest Tue, 10: 14, lowest Mon, 8: 0, cells with no data: 1')
    expect(readout()).toBeNull()
  })

  it('starts at the highest cell on Tab and moves by arrows, Home, End, Ctrl+Home, Ctrl+End; Esc and Tab leave', async () => {
    const user = userEvent.setup()
    render(<HeatMap title="Visits" rows={rows} columns={columns} maps={week} />)
    await user.tab()
    await user.tab()
    expect(plot()).toHaveFocus()
    expect(readout()).toHaveTextContent('Tue, 1014')
    for (const [key, text] of [
      ['{ArrowUp}', 'Mon, 103'],
      ['{ArrowRight}', 'Mon, 126'],
      ['{ArrowRight}', 'Mon, 126'],
      ['{ArrowDown}', 'Tue, 12No data'],
      ['{ArrowLeft}', 'Tue, 1014'],
      ['{Home}', 'Tue, 89'],
      ['{End}', 'Tue, 12No data'],
      ['{Control>}{Home}{/Control}', 'Mon, 80'],
      ['{Control>}{End}{/Control}', 'Tue, 12No data'],
    ] as const) {
      await user.keyboard(key)
      expect(readout(), key).toHaveTextContent(text)
    }
    expect(plot().querySelector('[aria-live=polite]')).toHaveTextContent('Tue, 12No data')
    expect(plot()).toHaveAccessibleDescription('Tue, 12 No data')
    await user.keyboard('{Escape}')
    expect(readout()).toBeNull()
    await user.keyboard('{ArrowRight}')
    await user.tab()
    expect(readout()).toBeNull()
  })

  it('reads the cell under the mouse until the mouse leaves, with the full number', () => {
    render(<HeatMap title="Visits" rows={rows} columns={columns} maps={[{ values: [[0.002, 1_234_567, 5], [1, 1, 1]] }]} />)
    fireEvent.pointerOver(cell(0, 1), { pointerType: 'mouse' })
    expect(readout()).toHaveTextContent('Mon, 101,234,567')
    fireEvent.pointerOver(cell(0, 0), { pointerType: 'mouse' })
    expect(readout()).toHaveTextContent('Mon, 80.002')
    fireEvent.pointerLeave(plot(), { pointerType: 'mouse' })
    expect(readout()).toBeNull()
  })

  it('keeps the reading of a finger until a tap outside', () => {
    render(<HeatMap title="Visits" rows={rows} columns={columns} maps={week} />)
    const touch = { pointerType: 'touch' }
    fireEvent.pointerOver(cell(0, 1), touch)
    fireEvent.pointerDown(cell(0, 1), touch)
    fireEvent.pointerUp(cell(0, 1), touch)
    fireEvent.pointerLeave(plot(), touch)
    fireEvent.focus(plot())
    expect(readout()).toHaveTextContent('Mon, 103')
    fireEvent.pointerDown(document.body, touch)
    expect(readout()).toBeNull()
  })

  it('drops the reading when a vertical swipe scrolls', () => {
    render(<HeatMap title="Visits" rows={rows} columns={columns} maps={week} />)
    fireEvent.pointerDown(cell(0, 1), { pointerType: 'touch' })
    fireEvent.pointerCancel(plot(), { pointerType: 'touch' })
    expect(readout()).toBeNull()
  })

  it('splits zero to a round top into five steps, and tells their ends in the legend', () => {
    render(<HeatMap title="Visits" rows={rows} columns={columns} maps={week} />)
    expect(legend()).toEqual(['0', '3', '6', '9', '12', '15', 'No data'])
    expect(cells().map((item) => item.querySelector('[data-step]')?.getAttribute('data-step') ?? null)).toEqual([null, '1', '2', '3', '5', null])
    expect(screen.getByText('1 of 6 cells have no data')).toBeInTheDocument()
    expect(cell(0, 0).querySelector('circle')).not.toBeNull()
    expect(cell(1, 2).querySelector('line')).not.toBeNull()
  })

  it('takes a fixed top, sends what lies beyond to the last step and ends the legend with "more"', () => {
    render(<HeatMap title="Visits" rows={rows} columns={columns} max={40} unit="min" maps={[{ values: [[0, 8, 9], [40, 212, 1]] }]} />)
    expect(legend()).toEqual(['0', '8', '16', '24', '32', 'more'])
    expect(cell(1, 1).querySelector('[data-step]')).toHaveAttribute('data-step', '5')
    fireEvent.pointerOver(cell(1, 1))
    expect(readout()).toHaveTextContent('212 min')
  })

  it('writes the unit after the last end', () => {
    render(<HeatMap title="Visits" rows={rows} columns={columns} max={40} unit="min" maps={week} />)
    expect(legend()).toEqual(['0', '8', '16', '24', '32', '40', 'min', 'No data'])
  })

  it('tells the true ends of small and very large steps', () => {
    const ends = (highest: number) => {
      const { unmount } = render(<HeatMap title="Visits" rows={rows} columns={columns} maps={[{ values: [[0, highest, 0], [0, 0, 0]] }]} />)
      const found = legend().slice(1)
      unmount()
      return found
    }
    expect(ends(0.7)).toEqual(['0.15', '0.3', '0.45', '0.6', '0.75'])
    expect(ends(1.2)).toEqual(['0.25', '0.5', '0.75', '1', '1.25'])
    expect(ends(0.002)).toEqual(['0.0004', '0.0008', '0.0012', '0.0016', '0.002'])
    expect(ends(1_200_000)).toEqual(['250K', '500K', '750K', '1M', '1.25M'])
  })

  it('names the highest and lowest cell with the unit and no fixed word', () => {
    render(<HeatMap title="Visits" rows={rows} columns={columns} unit="min" maps={two} />)
    expect(plot()).toHaveAccessibleName('Visits: highest This week, Tue, 10: 14 min, lowest This week, Mon, 8: 0 min')
  })

  it('says every cell is zero with a fixed top too', () => {
    render(<HeatMap title="Visits" rows={rows} columns={columns} max={40} maps={[{ values: [[0, 0, 0], [0, 0, 0]] }]} />)
    expect(legend()).toEqual(['0 in every cell'])
  })

  it('ignores a fixed top of zero or less', () => {
    render(<HeatMap title="Visits" rows={rows} columns={columns} max={0} maps={week} />)
    expect(legend()).toEqual(['0', '3', '6', '9', '12', '15', 'No data'])
    expect(cell(1, 1).querySelector('[data-step]')).toHaveAttribute('data-step', '5')
  })

  it('hides the dot and the slanted line from screen readers', () => {
    render(<HeatMap title="Visits" rows={rows} columns={columns} maps={week} />)
    for (const mark of document.querySelectorAll('[data-slot=heat-mark]')) expect(mark).toHaveAttribute('aria-hidden', 'true')
  })

  it('keeps names and printed values when the first of two maps is empty', () => {
    render(<HeatMap title="Visits" rows={rows} columns={columns} printValues maps={[{ name: 'This week', values: [[null, null, null], [null, null, null]] }, two[1]!]} />)
    expect([...document.querySelectorAll('[data-slot=heat-column]')].map((item) => item.textContent)).toEqual(columns)
    expect(cells().map((item) => item.textContent)).toEqual(['1', '1', '1', '2', '9', '1'])
  })

  it('keeps a loading grid without maps, and the shared skeleton without rows', () => {
    const bars = () => document.querySelectorAll('[data-slot=skeleton]')
    const { rerender } = render(<HeatMap title="Visits" rows={rows} columns={columns} maps={[]} loading />)
    expect(bars()).toHaveLength(rows.length + 3)
    rerender(<HeatMap title="Visits" rows={[]} columns={[]} maps={[]} loading />)
    expect(bars()).toHaveLength(1)
    expect(bars()[0]).toHaveClass('h-45')
  })

  it('takes one step per number when whole numbers stay below 5', () => {
    render(<HeatMap title="Visits" rows={rows} columns={columns} maps={[{ values: [[0, 1, 2], [3, 1, 2]] }]} />)
    expect(legend()).toEqual(['0', '1', '2', '3'])
    expect(cells().map((item) => item.querySelector('[data-step]')?.getAttribute('data-step') ?? null)).toEqual([null, '1', '3', '5', '1', '3'])
  })

  it('keeps the grid with a sentence when every cell is zero', () => {
    render(<HeatMap title="Visits" rows={rows} columns={columns} maps={[{ values: [[0, 0, 0], [0, 0, 0]] }]} />)
    expect(legend()).toEqual(['0 in every cell'])
    expect(cells()).toHaveLength(6)
    fireEvent.pointerOver(cell(1, 1))
    expect(readout()).toHaveTextContent('Tue, 100')
  })

  it('shows no data when every value is missing', () => {
    render(<HeatMap title="Visits" rows={rows} columns={columns} maps={[{ values: [[null, null, null], [null, null, null]] }]} />)
    expect(screen.getByText('No data for this period')).toBeInTheDocument()
    expect(screen.queryByRole('group')).toBeNull()
  })

  it('prints every value or none', () => {
    const { rerender } = render(<HeatMap title="Visits" rows={rows} columns={columns} maps={week} />)
    expect(cell(0, 1)).toHaveTextContent('')
    rerender(<HeatMap title="Visits" rows={rows} columns={columns} maps={week} printValues />)
    expect(cells().map((item) => item.textContent)).toEqual(['0', '3', '6', '9', '14', ''])
    rerender(<HeatMap title="Visits" rows={rows} columns={columns} maps={[{ values: [[1, 2, 123_456_789], [1, 1, 1]] }]} formatValue={(value) => `${value} euros exactly, all of it, and more words than the cell of a 600px map can hold, so none of the numbers is printed here`} printValues />)
    expect(cells().map((item) => item.textContent).join('')).toBe('')
  })

  it('puts see-through cells over a drawing, without names or printed values', () => {
    render(<HeatMap title="Visits" rows={rows} columns={columns} maps={week} printValues drawing={{ width: 300, height: 200, shapes: <path d="M0 0H300" /> }} />)
    expect(document.querySelector('[data-slot=heat-drawing] path')).not.toBeNull()
    expect(cells().map((item) => item.textContent).join('')).toBe('')
    expect(screen.queryByText('Mon')).toBeNull()
    expect(cell(0, 1).querySelector('[data-step]')).toHaveClass('opacity-50')
  })

  it('holds two maps on one scale with one Tab stop, and reads both values', async () => {
    const user = userEvent.setup()
    render(<HeatMap title="Visits" rows={rows} columns={columns} maps={two} />)
    expect(screen.getByText('This week')).toBeInTheDocument()
    expect(screen.getByText('Last week')).toBeInTheDocument()
    expect(screen.getAllByRole('list', { name: 'Legend' })).toHaveLength(1)
    expect(cell(1, 1, 1).querySelector('[data-step]')).toHaveAttribute('data-step', '3')
    fireEvent.pointerOver(cell(0, 2, 1))
    expect(readout()).toHaveTextContent('Mon, 12This week6Last week1')
    expect(document.querySelectorAll('[data-slot=heat-active]')).toHaveLength(2)
    await user.tab()
    await user.tab()
    await user.tab()
    expect(document.body).toHaveFocus()
  })

  it('says in its place that one map of two has no data', () => {
    render(<HeatMap title="Visits" rows={rows} columns={columns} maps={[two[0]!, { name: 'Last week', values: [[null, null, null], [null, null, null]] }]} />)
    expect(screen.getByText('No data for this period')).toBeInTheDocument()
    expect(cells()).toHaveLength(6)
    expect(screen.queryByText(/cells have no data/)).toBeNull()
  })

  it('turns the table so the longer side runs down, keeps the first column in place, and switches back', async () => {
    const user = userEvent.setup()
    render(<HeatMap title="Visits" rows={rows} columns={columns} maps={week} columnHeading="Hour" />)
    await user.click(screen.getByRole('radio', { name: 'Table' }))
    const table = screen.getByRole('table', { name: 'Visits' })
    expect(within(table).getAllByRole('columnheader').map((item) => item.textContent)).toEqual(['Hour', 'Mon', 'Tue'])
    expect(within(table).getAllByRole('rowheader').map((item) => item.textContent)).toEqual(columns)
    expect(within(table).getAllByRole('rowheader')[0]).toHaveClass('sticky', 'start-0')
    expect(within(table).getAllByRole('cell').map((item) => item.textContent)).toEqual(['0', '9', '3', '14', '6', '–'])
    await user.click(screen.getByRole('radio', { name: 'Chart' }))
    expect(plot()).toBeInTheDocument()
  })

  it('gives two maps two named tables', async () => {
    const user = userEvent.setup()
    render(<HeatMap title="Visits" rows={rows} columns={columns} maps={two} />)
    await user.click(screen.getByRole('radio', { name: 'Table' }))
    expect(screen.getAllByRole('table').map((item) => item.getAttribute('aria-label'))).toEqual(['Visits, This week', 'Visits, Last week'])
  })

  it('goes through loading and error, and keeps the view across another period', async () => {
    const user = userEvent.setup()
    const retry = vi.fn()
    const props = { title: 'Visits', rows, columns, maps: week }
    const { rerender } = render(<HeatMap {...props} loading />)
    expect(screen.getByRole('status')).toHaveTextContent('Loading chart')
    rerender(<HeatMap {...props} error onRetry={retry} />)
    await user.click(screen.getByRole('button', { name: 'Retry' }))
    expect(retry).toHaveBeenCalledOnce()
    rerender(<HeatMap {...props} />)
    await user.click(screen.getByRole('radio', { name: 'Table' }))
    rerender(<HeatMap {...props} loading />)
    rerender(<HeatMap {...props} />)
    expect(screen.getByRole('table', { name: 'Visits' })).toBeInTheDocument()
  })

  it('takes its words from chartLabels', () => {
    render(<HeatMap title="Visits" rows={rows} columns={columns} maps={week} chartLabels={{ noData: 'Keine Daten', legend: 'Legende', missingCells: (missing, total) => `${missing}/${total}`, heatSummary: () => 'Visits zusammengefasst' }} />)
    expect(screen.getByRole('group', { name: 'Visits zusammengefasst' })).toBeInTheDocument()
    expect(screen.getByRole('list', { name: 'Legende' })).toHaveTextContent('Keine Daten')
    expect(screen.getByText('1/6')).toBeInTheDocument()
  })
})

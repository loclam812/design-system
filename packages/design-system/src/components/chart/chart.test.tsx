import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { DirectionProvider } from '../../lib/direction.js'
import { BarChart, LineChart, Sparkline } from './chart.js'

const euros = (value: number) => `€ ${value.toLocaleString('en-US')}`

describe('Sparkline', () => {
  it('draws the shape and says it in words', () => {
    render(<Sparkline label="Revenue" values={[10, 5, 40, 30]} />)
    expect(screen.getByRole('img', { name: 'Revenue: from 10 to 30, high 40, low 5' })).toBeInTheDocument()
    expect(document.querySelector('[data-slot=sparkline] path')).toHaveClass('stroke-primary')
  })
})

describe('BarChart', () => {
  const data = [
    { label: 'Pending', value: 48 },
    { label: 'Shipped', value: 41 },
    { label: 'Delivered', value: 17 },
  ]

  it('shows each bar with its label and value, and summarises the extremes', () => {
    render(<BarChart title="Orders by status" data={data} />)
    expect(screen.getByRole('group', { name: 'Orders by status: highest Pending 48, lowest Delivered 17' })).toBeInTheDocument()
    const rows = document.querySelectorAll('[data-slot=bar-row]')
    expect([...rows].map((row) => row.textContent)).toEqual(['Pending48', 'Shipped41', 'Delivered17'])
  })

  it('rounds the far end of each bar by physical side, because bars are placed from the left even in right-to-left', () => {
    render(
      <DirectionProvider dir="rtl">
        <div dir="rtl">
          <BarChart title="Change" data={[{ label: 'Up', value: 5 }, { label: 'Down', value: -5 }]} />
        </div>
      </DirectionProvider>,
    )
    const [up, down] = [...document.querySelectorAll('[data-slot=bar]')]
    expect(up).toHaveClass('rounded-r-sm')
    expect(down).toHaveClass('rounded-l-sm')
  })

  it('draws every bar from zero, so lengths compare', () => {
    render(<BarChart title="Orders by status" data={data} />)
    const widths = [...document.querySelectorAll<HTMLElement>('[data-slot=bar-row] [data-slot=bar]')].map((bar) => parseFloat(bar.style.width))
    expect(widths[0]).toBe(100)
    expect(widths[2]).toBeCloseTo((17 / 48) * 100, 1)
  })

  it('steps through bars with the arrow keys, Home and End, showing the value', async () => {
    const user = userEvent.setup()
    render(<BarChart title="Orders by status" data={data} formatValue={euros} />)
    await user.tab()
    await user.tab()
    expect(screen.getByRole('group', { name: /Orders by status/ })).toHaveFocus()
    expect(screen.getByRole('tooltip')).toHaveTextContent('Delivered€ 17')
    await user.keyboard('{Home}')
    expect(screen.getByRole('tooltip')).toHaveTextContent('Pending€ 48')
    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('tooltip')).toHaveTextContent('Shipped€ 41')
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('tooltip')).toBeNull()
  })

  it('switches to a table of the same data', async () => {
    const user = userEvent.setup()
    render(<BarChart title="Orders by status" data={data} />)
    await user.click(screen.getByRole('radio', { name: 'Table' }))
    const table = within(screen.getByRole('region', { name: 'Orders by status' })).getByRole('table')
    expect(within(table).getAllByRole('row').map((row) => row.textContent)).toEqual(['LabelValue', 'Pending48', 'Shipped41', 'Delivered17'])
  })
})

describe('LineChart', () => {
  const labels = ['Nov 1', 'Nov 2', 'Nov 3', 'Nov 4']
  const series = [
    { name: 'This year', values: [18_400, 22_000, null, 41_200] },
    { name: 'Last year', values: [16_100, 15_000, 19_800, 22_900] },
  ]

  it('names two series with a legend and direct labels, from the fixed palette', () => {
    render(<LineChart title="Revenue" labels={labels} series={series} />)
    expect(within(screen.getByRole('list', { name: 'Legend' })).getAllByRole('listitem').map((item) => item.textContent)).toEqual(['This year', 'Last year'])
    const lines = document.querySelectorAll('[data-slot=line-series]')
    expect(lines[0]).toHaveClass('stroke-chart-1')
    expect(lines[1]).toHaveClass('stroke-chart-2')
    expect([...document.querySelectorAll('[data-slot=line-label]')].map((label) => label.textContent)).toEqual(['This year', 'Last year'])
  })

  it('draws a dot for a value with no neighbour, so it does not vanish from the plot', () => {
    render(<LineChart title="Revenue" labels={['A', 'B', 'C', 'D', 'E']} series={[{ name: 'Sales', values: [3, null, 5, null, 7] }]} />)
    expect(document.querySelectorAll('[data-slot=line-dot]')).toHaveLength(3)
  })

  it('draws no dot where a line already runs through the value', () => {
    render(<LineChart title="Revenue" labels={['A', 'B', 'C']} series={[{ name: 'Sales', values: [3, 4, 5] }]} />)
    expect(document.querySelectorAll('[data-slot=line-dot]')).toHaveLength(0)
  })

  it('thins the x-axis labels and never crowds the last one', () => {
    const days = Array.from({ length: 14 }, (_, index) => `D${index + 1}`)
    render(<LineChart title="Visits" labels={days} series={[{ name: 'Visits', values: days.map((_, index) => index) }]} />)
    const shown = [...document.querySelectorAll('[data-slot=x-label]')].map((label) => label.textContent)
    expect(shown).toEqual(['D1', 'D4', 'D7', 'D10', 'D14'])
  })

  it('keeps a narrow chart readable: no direct labels, x labels by the room there is, the legend stays', () => {
    const width = vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(320)
    const days = Array.from({ length: 14 }, (_, index) => `D${index + 1}`)
    render(<LineChart title="Revenue" labels={days} series={[{ name: 'This year', values: days.map((_, index) => index) }, { name: 'Last year', values: days.map((_, index) => index / 2) }]} />)
    expect(document.querySelectorAll('[data-slot=line-label]')).toHaveLength(0)
    expect(screen.getByRole('list', { name: 'Legend' })).toBeInTheDocument()
    expect([...document.querySelectorAll('[data-slot=x-label]')].map((label) => label.textContent)).toEqual(['D1', 'D6', 'D14'])
    width.mockRestore()
  })

  it('breaks the line at a missing value instead of drawing zero', () => {
    render(<LineChart title="Revenue" labels={labels} series={series} />)
    const first = document.querySelectorAll('[data-slot=line-series]')[0]!.getAttribute('d')!
    expect(first.match(/M/g)).toHaveLength(2)
  })

  it('uses the brand colour and no legend for one series', () => {
    render(<LineChart title="Revenue" labels={labels} series={[series[1]!]} />)
    expect(screen.queryByRole('list', { name: 'Legend' })).toBeNull()
    expect(document.querySelector('[data-slot=line-series]')).toHaveClass('stroke-primary')
  })

  it('reads every series at the focused point', async () => {
    const user = userEvent.setup()
    render(<LineChart title="Revenue" labels={labels} series={series} formatValue={euros} />)
    await user.tab()
    await user.tab()
    expect(screen.getByRole('tooltip')).toHaveTextContent('Nov 4This year€ 41,200Last year€ 22,900')
    await user.keyboard('{ArrowLeft}')
    expect(screen.getByRole('tooltip')).toHaveTextContent('Nov 3This yearNo dataLast year€ 19,800')
  })

  it('has built-in loading, error and empty states', async () => {
    const user = userEvent.setup()
    const onRetry = vi.fn()
    const { rerender } = render(<LineChart title="Revenue" labels={labels} series={series} loading />)
    expect(screen.getByRole('status')).toHaveTextContent('Loading chart')
    rerender(<LineChart title="Revenue" labels={labels} series={series} error onRetry={onRetry} />)
    await user.click(screen.getByRole('button', { name: 'Retry' }))
    expect(onRetry).toHaveBeenCalledOnce()
    rerender(<LineChart title="Revenue" labels={labels} series={[{ name: 'This year', values: [null, null, null, null] }]} />)
    expect(screen.getByText('No data for this period')).toBeInTheDocument()
  })
})

describe('Chart labels', () => {
  const german = {
    loading: 'Diagramm wird geladen',
    error: 'Das Diagramm konnte nicht geladen werden.',
    retry: 'Erneut versuchen',
    emptyTitle: 'Keine Daten für diesen Zeitraum',
    emptyDescription: 'Werte erscheinen hier, sobald es welche gibt.',
    chart: 'Diagramm',
    table: 'Tabelle',
    legend: 'Legende',
    noData: 'Keine Daten',
  }
  const data = [{ label: 'A', value: 1 }]
  const series = [
    { name: 'Dieses Jahr', values: [1, null] },
    { name: 'Letztes Jahr', values: [2, 3] },
  ]

  it('takes the words of the states, the view switch, the legend and the tooltip from chartLabels', async () => {
    const user = userEvent.setup()
    const onRetry = vi.fn()
    const { rerender } = render(<BarChart title="Umsatz" data={data} chartLabels={german} loading />)
    expect(screen.getByRole('status')).toHaveTextContent('Diagramm wird geladen')
    rerender(<BarChart title="Umsatz" data={data} chartLabels={german} error onRetry={onRetry} />)
    expect(screen.getByRole('status')).toHaveTextContent('Das Diagramm konnte nicht geladen werden.')
    await user.click(screen.getByRole('button', { name: 'Erneut versuchen' }))
    expect(onRetry).toHaveBeenCalledOnce()
    rerender(<BarChart title="Umsatz" data={[]} chartLabels={german} />)
    expect(screen.getByText('Keine Daten für diesen Zeitraum')).toBeInTheDocument()
    expect(screen.getByText('Werte erscheinen hier, sobald es welche gibt.')).toBeInTheDocument()
    rerender(<BarChart title="Umsatz" data={data} chartLabels={german} />)
    await user.click(screen.getByRole('radio', { name: 'Tabelle' }))
    expect(screen.getByRole('radio', { name: 'Diagramm' })).toBeInTheDocument()
    rerender(<LineChart title="Umsatz" labels={['1', '2']} series={series} chartLabels={german} />)
    expect(screen.getByRole('list', { name: 'Legende' })).toBeInTheDocument()
    await user.tab()
    await user.tab()
    await user.keyboard('{Home}{ArrowRight}')
    expect(screen.getByRole('tooltip')).toHaveTextContent('Dieses JahrKeine Daten')
  })

  const labels = {
    view: (title: string) => `Ansicht ${title}`,
    sparklineSummary: (label: string, from: string, to: string, high: string, low: string) => `${label}: von ${from} bis ${to}, Hoch ${high}, Tief ${low}`,
    barSummary: (title: string, highest: string, lowest: string) => `${title}: Höchster ${highest}, Niedrigster ${lowest}`,
    lineSummary: (title: string, names: string[], from: string, to: string, latest: { name: string; value: string | null }[]) =>
      `${title}: ${names.join(' und ')}, ${from} bis ${to}. Zuletzt: ${latest.map((point) => `${point.name} ${point.value ?? 'keine Daten'}`).join('; ')}.`,
  }

  it('writes the sparkline summary from a German label', () => {
    render(<Sparkline label="Umsatz" values={[10, 5, 40, 30]} chartLabels={labels} />)
    expect(screen.getByRole('img', { name: 'Umsatz: von 10 bis 30, Hoch 40, Tief 5' })).toBeInTheDocument()
  })

  it('names the view switch and the bar summary from German labels', () => {
    render(<BarChart title="Umsatz" data={[{ label: 'A', value: 1 }, { label: 'B', value: 3 }]} chartLabels={labels} />)
    expect(screen.getByRole('radiogroup', { name: 'Ansicht Umsatz' })).toBeInTheDocument()
    expect(screen.getByRole('group', { name: 'Umsatz: Höchster B 3, Niedrigster A 1' })).toBeInTheDocument()
  })

  it('writes the line summary from a German label', () => {
    render(<LineChart title="Umsatz" labels={['Nov 1', 'Nov 2']} series={[{ name: 'Dieses Jahr', values: [1, 2] }, { name: 'Letztes Jahr', values: [3, null] }]} chartLabels={labels} />)
    expect(screen.getByRole('group', { name: 'Umsatz: Dieses Jahr und Letztes Jahr, Nov 1 bis Nov 2. Zuletzt: Dieses Jahr 2; Letztes Jahr 3.' })).toBeInTheDocument()
  })
})

describe('LineChart drawing', () => {
  const series = [{ name: 'Visits', values: [1, 2, 3] }]
  const labels = ['Mon', 'Tue', 'Wed']
  const observed: Element[] = []
  const OriginalObserver = globalThis.ResizeObserver

  beforeEach(() => {
    observed.length = 0
    globalThis.ResizeObserver = class {
      observe(element: Element) {
        observed.push(element)
      }
      unobserve() {}
      disconnect() {}
    }
  })
  afterEach(() => {
    globalThis.ResizeObserver = OriginalObserver
  })

  it('draws the plot once data arrives after loading', () => {
    const { rerender } = render(<LineChart title="Visits" labels={labels} series={series} loading />)
    rerender(<LineChart title="Visits" labels={labels} series={series} />)
    expect(document.querySelector('[data-slot=line-series]')).toBeInTheDocument()
  })

  it('watches the container that is on screen after Table and back to Chart', async () => {
    const user = userEvent.setup()
    render(<LineChart title="Visits" labels={labels} series={series} />)
    await user.click(screen.getByRole('radio', { name: 'Table' }))
    await user.click(screen.getByRole('radio', { name: 'Chart' }))
    const plot = screen.getByRole('group', { name: /Visits/ })
    expect(observed.filter((element) => element.isConnected && element.getAttribute('role') === 'group')).toEqual([plot])
  })

  it('keeps the plot text left to right on a right-to-left page', () => {
    render(
      <DirectionProvider dir="rtl">
        <div dir="rtl">
          <LineChart title="Visits" labels={labels} series={series} />
        </div>
      </DirectionProvider>,
    )
    expect(document.querySelector('svg')).toHaveClass('[direction:ltr]')
  })
})

describe('BarChart live readout', () => {
  it('announces the bar that the arrow keys reach', async () => {
    const user = userEvent.setup()
    render(<BarChart title="Orders" data={[{ label: 'Pending', value: 48 }, { label: 'Shipped', value: 41 }]} />)
    const group = screen.getByRole('group', { name: /Orders/ })
    await user.tab()
    await user.tab()
    await user.keyboard('{Home}')
    const live = group.querySelector('[aria-live=polite]')
    expect(live).toHaveTextContent('Pending 48')
    expect(group).toHaveAccessibleDescription('Pending 48')
  })
})

describe('chart review fixes', () => {
  const weeks = ['Mon', 'Tue', 'Mon', 'Tue']

  it('keeps every row and x-label when labels repeat, without duplicate-key warnings', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    render(<LineChart title="Visits" labels={weeks} series={[{ name: 'Visits', values: [1, 2, 3, 4] }]} />)
    render(<BarChart title="Orders" data={weeks.map((label, value) => ({ label, value }))} />)
    expect(document.querySelectorAll('[data-slot=bar-row]')).toHaveLength(4)
    expect(error.mock.calls.filter((call) => String(call[0]).includes('same key'))).toEqual([])
    error.mockRestore()
  })

  it('clamps the active point when the data shrinks under focus', async () => {
    const user = userEvent.setup()
    const { rerender } = render(<LineChart title="Visits" labels={['A', 'B', 'C', 'D']} series={[{ name: 'Visits', values: [1, 2, 3, 4] }]} />)
    await user.tab()
    await user.tab()
    expect(screen.getByRole('tooltip')).toHaveTextContent('D')
    rerender(<LineChart title="Visits" labels={['A', 'B']} series={[{ name: 'Visits', values: [1, 2] }]} />)
    expect(screen.getByRole('tooltip')).toHaveTextContent('B')
    expect(document.body).not.toHaveTextContent(/NaN|undefined/)
    expect(document.querySelector('circle[cy=NaN]')).toBeNull()
  })

  it('announces only keyboard moves, not pointer moves or the focus itself', async () => {
    const user = userEvent.setup()
    render(<LineChart title="Visits" labels={['A', 'B', 'C']} series={[{ name: 'Visits', values: [1, 2, 3] }]} />)
    const group = screen.getByRole('group', { name: /Visits/ })
    const live = group.querySelector('[aria-live=polite]')!
    fireEvent.pointerMove(group, { clientX: 0 })
    expect(screen.getByRole('tooltip')).toBeInTheDocument()
    expect(live).toBeEmptyDOMElement()
    await user.tab()
    await user.tab()
    expect(live).toBeEmptyDOMElement()
    expect(group).toHaveAccessibleDescription(/A.*Visits1/)
    await user.keyboard('{ArrowRight}')
    expect(live).toHaveTextContent('B')
  })

  it('does not announce a bar reached by the pointer', async () => {
    const user = userEvent.setup()
    render(<BarChart title="Orders" data={[{ label: 'Pending', value: 48 }, { label: 'Shipped', value: 41 }]} />)
    await user.hover(document.querySelector('[data-slot=bar-row]')!)
    expect(screen.getByRole('tooltip')).toHaveTextContent('Pending')
    expect(screen.getByRole('group', { name: /Orders/ }).querySelector('[aria-live=polite]')).toBeEmptyDOMElement()
  })
})

describe('a finger tap', () => {
  // The order a browser sends for a tap: the pointer leaves before the tap gives focus.
  function tap(plot: Element, on: Element) {
    const touch = { pointerType: 'touch' }
    fireEvent.pointerEnter(on, touch)
    fireEvent.pointerDown(on, touch)
    fireEvent.pointerUp(on, touch)
    fireEvent.pointerLeave(plot, touch)
    fireEvent.focus(plot)
  }

  it('reads the tapped bar, not the last one, until a tap outside', () => {
    render(<BarChart title="Orders" data={[{ label: 'Paid', value: 41 }, { label: 'Refunded', value: 5 }]} />)
    const plot = screen.getByRole('group', { name: /Orders/ })
    const first = document.querySelector('[data-slot=bar-row]')!
    tap(plot, first)
    expect(screen.getByRole('tooltip')).toHaveTextContent('Paid41')
    tap(plot, first)
    expect(screen.getByRole('tooltip')).toHaveTextContent('Paid41')
    fireEvent.pointerDown(document.body, { pointerType: 'touch' })
    expect(screen.queryByRole('tooltip')).toBeNull()
  })

  it('reads the tapped point of a line, not the last one', () => {
    render(<LineChart title="Visits" labels={['Mon', 'Tue', 'Wed']} series={[{ name: 'Web', values: [1, 2, 3] }]} />)
    const plot = screen.getByRole('group', { name: /Visits/ })
    tap(plot, plot)
    expect(screen.getByRole('tooltip')).toHaveTextContent('MonWeb1')
  })
})

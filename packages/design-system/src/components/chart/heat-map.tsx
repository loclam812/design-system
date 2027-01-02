import { type KeyboardEvent, type PointerEvent, type ReactNode, useId, useState } from 'react'
import { cn } from '../../lib/cn.js'
import { focusRing } from '../../lib/focus.js'
import { useLabels, useLocale, useWords } from '../../lib/language.js'
import { Skeleton } from '../skeleton/skeleton.js'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../table/table.js'
import { ChartFrame, type ChartStateProps, ChartTooltip, usePointerReading, useWidth } from './chart.js'
import { heatSteps } from './scale.js'

const fills = ['bg-heat-1', 'bg-heat-2', 'bg-heat-3', 'bg-heat-4', 'bg-heat-5']
const inks = ['text-fg', 'text-fg', 'text-heat-3-fg', 'text-primary-fg', 'text-primary-fg']

const defaultLabels = {
  noData: 'No data',
  emptyTitle: 'No data for this period',
  legend: 'Legend',
  more: 'more',
  allZero: 'in every cell',
  missingCells: (missing: number, total: number) => `${missing} of ${total} cells have no data`,
  heatSummary: (title: string, highest: string, lowest: string, missing: number) =>
    `${title}: highest ${highest}, lowest ${lowest}${missing > 0 ? `, cells with no data: ${missing}` : ''}`,
}

export interface HeatMapData {
  /** Heads the map and its values in the readout; needed when there are two. */
  name?: string
  /** `values[row][column]`, zero or more; `null` where there is no data. */
  values: (number | null)[][]
}

export interface HeatMapDrawing {
  width: number
  height: number
  /** SVG shapes in a `width` by `height` box. They take the theme's text colour as their stroke. */
  shapes: ReactNode
}

export interface HeatMapProps extends ChartStateProps {
  /** Row names, top to bottom; spoken when a drawing hides them. */
  rows: string[]
  /** Column names, left to right; at most 24. */
  columns: string[]
  /** One map, or two to compare on one scale. */
  maps: HeatMapData[]
  /** Fixes the top of the scale; values beyond it take the last step. */
  max?: number
  /** Follows the number in the readout, the table and the legend's last end. */
  unit?: string
  /** Prints every value in its cell, or none when they do not fit. */
  printValues?: boolean
  /** A line drawing under the grid, such as a floor plan; the grid takes its shape. */
  drawing?: HeatMapDrawing
  /** Heads the first column of the table view when the rows run down. */
  rowHeading?: string
  /** Heads the first column of the table view when the columns run down. */
  columnHeading?: string
}

interface Position {
  row: number
  column: number
  map: number
}

function Mark({ none }: { none: boolean }) {
  return (
    <svg aria-hidden="true" data-slot="heat-mark" className={cn('absolute inset-0 size-full', none && 'bg-surface')}>
      {none ? <line x1="20%" y1="80%" x2="80%" y2="20%" className="stroke-border-strong stroke-[1.5]" /> : <circle cx="50%" cy="50%" r="1.5" className="fill-border-strong" />}
    </svg>
  )
}

function Step({ step, faded }: { step: number; faded: boolean }) {
  return <span data-slot="heat-step" data-step={step} className={cn('absolute inset-0', fills[step - 1], faded && 'opacity-50')} />
}

/**
 * Where a quantity gathers, by two names (day and hour) or by place on a drawing: a grid of cells in five steps of the brand colour.
 *
 * Rules:
 * - Use it for up to 7 rows by 24 columns of values of zero or more, already grouped into cells, to see at a glance where a quantity gathers. For a trend use a LineChart, to compare up to about 12 amounts a BarChart. There is no scale around a midpoint such as more or less than planned: show two maps or a Table.
 * - Five steps of the brand hue, darker is more in light mode and lighter is more in dark mode. They cannot be told apart from a status colour: with a red brand a map can read as an alarm. The palest step is only about 1.3 to 1.5:1 on the card, so the readout and the table carry the values.
 * - Equal steps from zero to a round number. `max` fixes the top, and the legend then ends in "more" when a value lies beyond. Without it one value far above the rest leaves the map nearly all pale: fix the top where that can happen. Whole numbers below 5 get one step each.
 * - Zero is a small dot and no data (`null`) a slanted line; the legend shows both and a sentence counts the missing cells. When every value is zero the grid stays and the legend says so; when every value is missing the empty state shows.
 * - In forced colors (Windows contrast themes) a block rises a fifth of the cell with each step, printed values stand without blocks, and the cell being read gets a Highlight edge.
 * - Over a `drawing` the cells and the legend are half see-through and no values are printed; a line in the drawing can make a cell look further along than its step.
 * - A `drawing` is a line drawing in SVG shapes, drawn in the theme's colours, at most 430px high; photos are not supported.
 * - At most 24 columns. All stay on screen at 320px, about 7px a cell with long row names, so a tap can hit the neighbour; slide to the right cell or open the table. A cell is at most 72px wide and 28px high, 24px below 480px.
 * - Hover, a tap or a sideways slide, or the keys read one cell; a vertical swipe scrolls. A cell does nothing on click.
 * - `printValues` prints short numbers in every cell, and none at all when the longest does not fit; so they go when the map narrows.
 * - Two `maps` share rows, columns, scale, legend and Tab stop, side by side from 760px; they load and fail together, so one failed load hides both.
 * - Long row names are cut at 30% of the width and column names are thinned: put names on rows, and put what differs first in a name.
 * - The legend is always under the grid and cannot be clicked.
 * - Numbers are short in the legend and cells, and full in the readout and the table. Pass `formatValue` or `unit` for a unit.
 * - In right-to-left the rows, columns, legend and drawing stay left to right; the title, switch, sentence and the order of two maps follow the page.
 * - Chart | Table shows every value as text; the longer side runs down and the first column stays in place. Two maps give two tables.
 * - Loading, error with `onRetry`, and empty are built in.
 * - Words come in `chartLabels` (loading, error, retry, emptyTitle, emptyDescription, chart, table, view, legend, noData, more, allZero, missingCells, heatSummary).
 * - Accessibility: the grid is one focusable `group` named by the title, the highest and lowest cell and the number without data. Tab starts at the highest cell; arrows move, Home and End go to the row's ends, Ctrl+Home and Ctrl+End to the first and last cell, Esc clears. The cell reached is read from a polite live region and as the group's description. A screen reader in browse mode keeps the arrow keys: its user opens the table view, which holds every value.
 */
export function HeatMap({ title, rows, columns, maps, max, unit, printValues, drawing, rowHeading, columnHeading, formatValue, locale, className, chartLabels, loading, error, onRetry }: HeatMapProps) {
  chartLabels = useLabels('Chart', chartLabels)
  locale = useLocale(locale)
  const given = useWords('Chart')
  rowHeading ??= given?.labelHeading ?? 'Label'
  columnHeading ??= given?.labelHeading ?? 'Label'
  const labels = { ...defaultLabels, ...chartLabels }
  const short = formatValue ?? ((value: number) =>
    new Intl.NumberFormat(locale, {
      notation: value >= 10_000 ? 'compact' : 'standard',
      ...(value > 0 && value < 1 ? { maximumSignificantDigits: 1 } : { maximumFractionDigits: 1 }),
    }).format(value))
  const full = formatValue ?? ((value: number) => new Intl.NumberFormat(locale, { maximumSignificantDigits: 12 }).format(value))
  // Every automatic step end fits in 3 digits; fewer would round one into its neighbour.
  const end = formatValue ?? ((value: number) =>
    value < 10 || value >= 10_000 ? new Intl.NumberFormat(locale, { notation: value >= 10_000 ? 'compact' : 'standard', maximumSignificantDigits: 3 }).format(value) : short(value))
  const top = max !== undefined && max > 0 ? max : undefined
  const withUnit = (text: string) => (unit ? `${text} ${unit}` : text)

  const grids = maps.slice(0, 2).map((map) => {
    const values = rows.map((_, row) => columns.map((_, column) => {
      const value = map.values[row]?.[column]
      return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : null
    }))
    return { name: map.name, values, empty: values.every((line) => line.every((value) => value === null)) }
  })
  const shown = grids.filter((grid) => !grid.empty)
  const known = shown.flatMap((grid) => grid.values.flatMap((line, row) => line.flatMap((value, column) => (value === null ? [] : [{ value, row, column, map: grids.indexOf(grid) }]))))
  const total = shown.length * rows.length * columns.length
  const missing = total - known.length
  const highest = known.reduce((best, item) => (item.value > best.value ? item : best), known[0] ?? { value: 0, row: 0, column: 0, map: 0 })
  const lowest = known.reduce((best, item) => (item.value < best.value ? item : best), highest)
  const { count, step } = heatSteps(known.map((item) => item.value), top)
  const stepOf = (value: number) => (value <= 0 || count === 0 ? 0 : Math.max(1, Math.min(count, Math.ceil(value / step - 1e-9))))
  const colourOf = (index: number) => (count === 1 ? 5 : Math.round(1 + ((index - 1) * 4) / (count - 1)))

  const [ref, width] = useWidth()
  const [raw, setActive] = useState<Position>()
  const [byKey, setByKey] = useState(false)
  const active = raw && raw.row < rows.length && raw.column < columns.length && raw.map < grids.length ? raw : undefined
  const read = (position: Position | undefined) => {
    setByKey(false)
    setActive(position)
  }
  const { ref: touched, ...pointer } = usePointerReading(active !== undefined, () => read(undefined))
  const descId = useId()

  const measured = grids.findIndex((grid) => !grid.empty)
  const cellWidth = width / Math.max(1, columns.length)
  const print = Boolean(printValues) && !drawing && cellWidth >= Math.max(32, ...known.map((item) => short(item.value).length * 7 + 8))
  const columnRoom = Math.max(...columns.map((column) => column.length), 0) * 7 + 8
  const every = Math.max(1, Math.ceil((columns.length * columnRoom) / Math.max(1, width)))

  const cellName = (position: { row: number; column: number }) => `${rows[position.row]}, ${columns[position.column]}`
  const extreme = (item: typeof highest) => `${maps.length > 1 ? `${grids[item.map]?.name}, ` : ''}${cellName(item)}: ${withUnit(full(item.value))}`
  const valueText = (map: number) => {
    const value = active && grids[map]!.values[active.row]![active.column]
    return value === null || value === undefined ? labels.noData : withUnit(full(value))
  }
  const readout = active && (
    <>
      <p className="font-medium">{cellName(active)}</p>
      {grids.map((grid, map) => (
        <p key={map} className="flex justify-between gap-3">
          {grids.length > 1 && <span className="text-fg-muted">{grid.name}</span>}
          <span className="tabular-nums">{valueText(map)}</span>
        </p>
      ))}
    </>
  )

  function cellOf(target: EventTarget, map: number) {
    const found = (target as Element).closest('[data-cell]')?.getAttribute('data-cell')?.split(',').map(Number)
    if (found) read({ row: found[0]!, column: found[1]!, map })
  }

  function onPointerDown(event: PointerEvent, map: number) {
    touched.current = event.currentTarget.closest('[data-slot=heat-plot]')
    // A finger is captured by the cell it lands on; released, a slide reaches the other cells.
    const target = event.target as Element
    if (target.hasPointerCapture?.(event.pointerId)) target.releasePointerCapture(event.pointerId)
    cellOf(target, map)
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape') return read(undefined)
    const from = active ?? highest
    const lastRow = rows.length - 1
    const lastColumn = columns.length - 1
    const moves: Record<string, [number, number]> = {
      ArrowUp: [from.row - 1, from.column],
      ArrowDown: [from.row + 1, from.column],
      ArrowLeft: [from.row, from.column - 1],
      ArrowRight: [from.row, from.column + 1],
      Home: [event.ctrlKey ? 0 : from.row, 0],
      End: [event.ctrlKey ? lastRow : from.row, lastColumn],
    }
    const move = moves[event.key]
    if (!move) return
    event.preventDefault()
    setByKey(true)
    setActive({ row: Math.min(lastRow, Math.max(0, move[0])), column: Math.min(lastColumn, Math.max(0, move[1])), map: from.map })
  }

  // The longer side runs down.
  const turned = columns.length > rows.length
  const down = turned ? columns : rows
  const across = turned ? rows : columns
  const table = (
    <div className="grid min-w-0 gap-3">
      {grids.map((grid, map) => (
        <div key={map} className="grid min-w-0 gap-1">
          {grids.length > 1 && <p className="text-small font-medium text-fg">{grid.name}</p>}
          <Table aria-label={grids.length > 1 ? `${title}, ${grid.name}` : title}>
            <TableHeader>
              <TableRow>
                <TableHead className="sticky start-0">{turned ? columnHeading : rowHeading}</TableHead>
                {across.map((name, index) => <TableHead key={index} numeric>{name}</TableHead>)}
              </TableRow>
            </TableHeader>
            <TableBody>
              {down.map((name, line) => (
                <TableRow key={line}>
                  <TableHead scope="row" className="sticky start-0 h-[calc(var(--control-h)+8px)] bg-surface text-small text-fg">{name}</TableHead>
                  {across.map((_, index) => {
                    const value = grid.values[turned ? index : line]![turned ? line : index]!
                    return <TableCell key={index} numeric>{value === null ? '–' : withUnit(full(value))}</TableCell>
                  })}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ))}
    </div>
  )

  const rowHeight = 'h-7 @max-[480px]:h-6'
  const gap = 'gap-0.5 @max-[480px]:gap-px'
  const columnsStyle = { gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))` }
  const shape = drawing && { aspectRatio: `${drawing.width} / ${drawing.height}`, maxWidth: Math.min((430 * drawing.width) / drawing.height, 72 * columns.length) }
  const pair = cn('grid min-w-0 items-start gap-4', grids.length > 1 && '@min-[760px]:grid-cols-2')

  // As high as the switch, the maps and the legend; without rows or a drawing there is no shape to draw.
  const skeleton = rows.length === 0 && !shape ? undefined : (
    <div className="@container grid gap-3">
      <Skeleton className="h-9 w-32 justify-self-end" />
      <div className={pair}>
        {(grids.length > 0 ? grids : [undefined]).map((_, map) => (
          <div key={map} className={cn('grid min-w-0', grids.length > 1 ? 'gap-1' : gap)}>
            {grids.length > 1 && <Skeleton className="h-5 w-24" />}
            {shape ? (
              <Skeleton className="mx-auto w-full" style={shape} />
            ) : (
              <div className={cn('grid', gap)}>
                {rows.map((_, row) => <Skeleton key={row} className={cn('w-full', rowHeight)} />)}
                <Skeleton className="h-4 w-full" />
              </div>
            )}
          </div>
        ))}
      </div>
      <Skeleton className="h-7.5 w-1/2" />
    </div>
  )

  const cells = (map: number) => {
    const grid = grids[map]!
    return grid.values.flatMap((line, row) =>
      line.map((value, column) => {
        const index = value === null ? 0 : stepOf(value)
        return (
          <span key={`${row},${column}`} data-slot="heat-cell" data-cell={`${row},${column}`} data-print={print || undefined} className={cn('relative', !drawing && rowHeight)}>
            {index > 0 && <Step step={colourOf(index)} faded={Boolean(drawing)} />}
            {value === null && <Mark none />}
            {value === 0 && !print && <Mark none={false} />}
            {print && value !== null && (
              <span className={cn('absolute inset-0 flex items-center justify-center text-small tabular-nums', index ? inks[colourOf(index) - 1] : 'text-fg')}>{short(value)}</span>
            )}
            {active?.row === row && active.column === column && <span data-slot="heat-active" className="absolute inset-0 border-2 border-fg shadow-[inset_0_0_0_1px_var(--surface)]" />}
          </span>
        )
      }),
    )
  }

  const tooltip = active && (
    <ChartTooltip
      x={`${((active.column + 0.5) / columns.length) * 100}%`}
      y={`${((active.row < rows.length / 2 ? active.row + 1 : active.row) / rows.length) * 100}%`}
      // Shifted by its own width as far as the cell is along the grid, so it never leaves the grid's sides.
      shift={`-${((active.column + 0.5) / columns.length) * 100}% ${active.row < rows.length / 2 ? '4px' : 'calc(-100% - 4px)'}`}
    >
      {/* No wider than the grid, so the shift keeps it inside; 22px are the box's padding and border. */}
      <div className="w-max max-w-44 break-words" style={width ? { maxWidth: Math.max(112, Math.min(176, width - 22)) } : undefined}>{readout}</div>
    </ChartTooltip>
  )

  const legend = (
    <ul dir="ltr" aria-label={labels.legend} className="flex list-none flex-wrap items-start gap-y-1 p-0 text-caption text-fg-muted tabular-nums">
      <li className="me-3 flex items-center gap-1.5 @max-[480px]:basis-full">
        <span data-slot="heat-swatch" className="relative h-3 w-4"><Mark none={false} /></span>
        <span>{count === 0 ? `0 ${labels.allZero}` : short(0)}</span>
      </li>
      {Array.from({ length: count }, (_, index) => {
        const last = index === count - 1
        const beyond = last && top !== undefined && highest.value > top
        return (
          <li key={index} className="grid min-w-max max-w-12 flex-1 justify-items-stretch gap-0.5">
            <span data-slot="heat-swatch" className="relative h-3"><Step step={colourOf(index + 1)} faded={Boolean(drawing)} /></span>
            <span data-slot="heat-end" className="whitespace-nowrap ps-1 text-end">{beyond ? labels.more : end(step * (index + 1))}</span>
          </li>
        )
      })}
      {unit && count > 0 && !(top !== undefined && highest.value > top) && <li data-slot="heat-end" className="ms-1 self-end">{unit}</li>}
      {missing > 0 && (
        <li className="ms-3 flex items-center gap-1.5">
          <span data-slot="heat-swatch" className="relative h-3 w-4"><Mark none /></span>
          <span>{labels.noData}</span>
        </li>
      )}
    </ul>
  )

  return (
    <ChartFrame title={title} className={className} chartLabels={chartLabels} empty={shown.length === 0} table={table} skeleton={skeleton} loading={loading} error={error} onRetry={onRetry}>
      <div data-slot="heat-map" data-drawing={drawing ? '' : undefined} className="@container grid min-w-0 gap-3">
        <div
          role="group"
          tabIndex={0}
          data-slot="heat-plot"
          aria-label={labels.heatSummary(title, extreme(highest), extreme(lowest), missing)}
          aria-describedby={descId}
          onKeyDown={onKeyDown}
          onFocus={() => active || setActive({ row: highest.row, column: highest.column, map: highest.map })}
          onBlur={() => read(undefined)}
          {...pointer}
          className={cn('select-none rounded-md', pair, focusRing)}
        >
          {grids.map((grid, map) => (
            <div key={map} className="grid min-w-0 gap-1">
              {grids.length > 1 && <p className="text-small font-medium text-fg">{grid.name}</p>}
              {grid.empty ? (
                <p className="text-small text-fg-muted">{labels.emptyTitle}</p>
              ) : drawing ? (
                <div dir="ltr" className="relative mx-auto w-full" style={shape}>
                  <svg aria-hidden="true" data-slot="heat-drawing" viewBox={`0 0 ${drawing.width} ${drawing.height}`} className="absolute inset-0 size-full fill-none stroke-fg [&_*]:[vector-effect:non-scaling-stroke]">
                    {drawing.shapes}
                  </svg>
                  <div
                    ref={map === measured ? ref : undefined}
                    onPointerDown={(event) => onPointerDown(event, map)}
                    onPointerOver={(event) => cellOf(event.target, map)}
                    className={cn('absolute inset-0 grid touch-pan-y auto-rows-fr', gap)}
                    style={columnsStyle}
                  >
                    {cells(map)}
                  </div>
                  {active?.map === map && tooltip}
                </div>
              ) : (
                <div dir="ltr" className="flex min-w-0 items-start gap-2">
                  <div className={cn('grid max-w-[30%] shrink-0 text-small text-fg-muted', gap)}>
                    {rows.map((row, index) => <span key={index} className={cn('flex min-w-0 items-center', rowHeight)}><span className="truncate">{row}</span></span>)}
                  </div>
                  <div className="grid min-w-0 flex-1 gap-1" style={{ maxWidth: 72 * columns.length }}>
                    <div className="relative">
                      <div
                        ref={map === measured ? ref : undefined}
                        onPointerDown={(event) => onPointerDown(event, map)}
                        onPointerOver={(event) => cellOf(event.target, map)}
                        className={cn('grid touch-pan-y', gap)}
                        style={columnsStyle}
                      >
                        {cells(map)}
                      </div>
                      {active?.map === map && tooltip}
                    </div>
                    <div className={cn('grid text-caption text-fg-muted', gap)} style={columnsStyle}>
                      {columns.map((column, index) =>
                        index % every === 0 ? (
                          <span key={index} data-slot="heat-column" className={cn('truncate', every === 1 && 'text-center')} style={{ gridColumn: `${index + 1} / span ${Math.min(every, columns.length - index)}`, gridRow: 1 }}>
                            {column}
                          </span>
                        ) : null,
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
          <span id={descId} hidden>{readout}</span>
          <span aria-live="polite" className="sr-only">{byKey && readout}</span>
        </div>
        {legend}
        {missing > 0 && <p className="text-small text-fg-muted">{labels.missingCells(missing, total)}</p>}
      </div>
    </ChartFrame>
  )
}

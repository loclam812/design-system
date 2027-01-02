import { type KeyboardEvent, type PointerEvent, type ReactNode, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { cn } from '../../lib/cn.js'
import { focusRing } from '../../lib/focus.js'
import { useLabels, useLocale, useWords } from '../../lib/language.js'
import { Button } from '../button/button.js'
import { EmptyState } from '../empty-state/empty-state.js'
import { SegmentedControl, SegmentedControlItem } from '../segmented-control/segmented-control.js'
import { Skeleton } from '../skeleton/skeleton.js'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../table/table.js'
import { niceTicks, scaleLinear } from './scale.js'

const strokes = ['stroke-chart-1', 'stroke-chart-2', 'stroke-chart-3', 'stroke-chart-4', 'stroke-chart-5', 'stroke-chart-6', 'stroke-chart-7', 'stroke-chart-8']
const fills = ['fill-chart-1', 'fill-chart-2', 'fill-chart-3', 'fill-chart-4', 'fill-chart-5', 'fill-chart-6', 'fill-chart-7', 'fill-chart-8']
const swatches = ['bg-chart-1', 'bg-chart-2', 'bg-chart-3', 'bg-chart-4', 'bg-chart-5', 'bg-chart-6', 'bg-chart-7', 'bg-chart-8']

type Format = (value: number) => string

const defaultFormat = (locale?: string): Format => (value) =>
  new Intl.NumberFormat(locale, { notation: Math.abs(value) >= 10_000 ? 'compact' : 'standard', maximumFractionDigits: 1 }).format(value)

const defaultLineSummary = (title: string, names: string[], from: string, to: string, latest: { name: string; value: string | null }[]) =>
  `${title}: ${names.join(' and ')}, ${from} to ${to}. Latest: ${latest.map((point) => `${point.name} ${point.value ?? 'no data'}`).join(', ')}.`

export interface ChartLabels {
  loading?: string
  error?: string
  retry?: string
  emptyTitle?: string
  emptyDescription?: string
  chart?: string
  table?: string
  legend?: string
  noData?: string
  /** HeatMap: the legend's last end when values lie above a fixed `max`. */
  more?: string
  /** HeatMap: follows the 0 in the legend when every cell is zero. */
  allZero?: string
  missingCells?: (missing: number, total: number) => string
  /** HeatMap: `highest` and `lowest` name a cell and its value. */
  heatSummary?: (title: string, highest: string, lowest: string, missing: number) => string
  view?: (title: string) => string
  sparklineSummary?: (label: string, from: string, to: string, high: string, low: string) => string
  barSummary?: (title: string, highest: string, lowest: string) => string
  /** `latest` holds each series' last value, formatted, or `null` when it has none. */
  lineSummary?: (title: string, series: string[], from: string, to: string, latest: { name: string; value: string | null }[]) => string
}

export interface ChartStateProps {
  /** Names the chart: its table, its view switch, and the start of its summary. */
  title: string
  formatValue?: Format
  /** BCP 47 tag for the default number format. */
  locale?: string
  loading?: boolean
  error?: boolean
  onRetry?: () => void
  /** Replaces the fixed words. Named `chartLabels` because LineChart's `labels` are its x-axis labels. */
  chartLabels?: ChartLabels
  className?: string
}

export function useWidth() {
  const [element, ref] = useState<HTMLDivElement | null>(null)
  const [width, setWidth] = useState(0)
  useLayoutEffect(() => {
    if (!element) return
    // A hidden or unlaid-out container reports 0; draw at a sensible width until it has one.
    const measure = () => setWidth(element.clientWidth || 600)
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [element])
  return [ref, width] as const
}

/** A mouse reads while it is over the plot; a finger leaves its reading until a tap outside, or a scroll takes the gesture. */
export function usePointerReading(reading: boolean, clear: () => void) {
  const plot = useRef<Element | null>(null)
  const latest = useRef(clear)
  latest.current = clear
  useEffect(() => {
    if (!reading) return
    const outside = (event: Event) => {
      if (plot.current && !plot.current.contains(event.target as Node)) latest.current()
    }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [reading])
  return {
    ref: plot,
    onPointerLeave: (event: PointerEvent) => {
      if (event.pointerType !== 'touch') latest.current()
    },
    onPointerCancel: () => latest.current(),
  }
}

function useActivePoint(count: number) {
  const [raw, setRaw] = useState<number>()
  const [byKey, setByKey] = useState(false)
  const active = raw === undefined || count === 0 ? undefined : Math.min(raw, count - 1)
  const setActive = (index: number | undefined) => {
    setByKey(false)
    setRaw(index)
  }
  function onKeyDown(event: KeyboardEvent) {
    const moves: Record<string, number | undefined> = {
      ArrowRight: Math.min(count - 1, (active ?? -1) + 1),
      ArrowDown: Math.min(count - 1, (active ?? -1) + 1),
      ArrowLeft: Math.max(0, (active ?? count) - 1),
      ArrowUp: Math.max(0, (active ?? count) - 1),
      Home: 0,
      End: count - 1,
    }
    if (event.key === 'Escape') setActive(undefined)
    else if (event.key in moves) {
      event.preventDefault()
      setByKey(true)
      setRaw(moves[event.key])
    }
  }
  const { ref: touched, ...pointer } = usePointerReading(active !== undefined, () => setActive(undefined))
  return { active, announce: byKey, setActive, touched, pointer, onKeyDown, onFocus: () => setRaw((current) => current ?? count - 1), onBlur: () => setActive(undefined) }
}

export function ChartFrame({
  title,
  loading,
  error,
  onRetry,
  chartLabels,
  empty,
  table,
  skeleton = <Skeleton className="h-45 w-full" />,
  className,
  children,
}: Omit<ChartStateProps, 'formatValue' | 'locale'> & { empty: boolean; table: ReactNode; skeleton?: ReactNode; children: ReactNode }) {
  chartLabels = useLabels('Chart', chartLabels)
  const [view, setView] = useState('chart')
  if (loading) {
    return (
      <div data-slot="chart" className={cn('grid gap-2', className)}>
        <span role="status" className="sr-only">{chartLabels?.loading ?? 'Loading chart'}</span>
        {skeleton}
      </div>
    )
  }
  if (error) {
    return (
      <div data-slot="chart" role="status" className={cn('flex flex-wrap items-center gap-3 text-small text-fg-muted', className)}>
        {chartLabels?.error ?? 'Could not load the chart.'}
        {onRetry && <Button variant="outline" size="sm" onClick={onRetry}>{chartLabels?.retry ?? 'Retry'}</Button>}
      </div>
    )
  }
  if (empty) return <EmptyState data-slot="chart" className={className} title={chartLabels?.emptyTitle ?? 'No data for this period'} description={chartLabels?.emptyDescription ?? 'Values appear here once there are some.'} />
  return (
    <div data-slot="chart" className={cn('grid gap-3', className)}>
      <SegmentedControl aria-label={chartLabels?.view?.(title) ?? `${title} view`} value={view} onValueChange={setView} className="justify-self-end">
        <SegmentedControlItem value="chart">{chartLabels?.chart ?? 'Chart'}</SegmentedControlItem>
        <SegmentedControlItem value="table">{chartLabels?.table ?? 'Table'}</SegmentedControlItem>
      </SegmentedControl>
      {view === 'table' ? table : children}
    </div>
  )
}

export function ChartTooltip({ x, y, shift, children }: { x: number | string; y: number | string; shift?: string; children: ReactNode }) {
  return (
    <div
      role="tooltip"
      className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-md border border-border bg-surface px-2.5 py-1.5 text-small text-fg shadow-md"
      style={{ left: x, top: y, translate: shift }}
    >
      {children}
    </div>
  )
}

export interface SparklineProps {
  /** Names the figure; the summary reads "<label>: from … to …, high …, low …". */
  label: string
  values: number[]
  formatValue?: Format
  locale?: string
  className?: string
  chartLabels?: ChartLabels
}

/**
 * The shape of a figure over time, without axes, beside a key figure.
 *
 * Rules:
 * - Put it under a key figure (DescriptionItem `chart`); the figure and its change text carry the numbers, the sparkline only the shape.
 * - One series, in the brand colour. `label` names the figure for screen readers.
 * - In forced colors (Windows contrast themes) the line takes the text colour.
 * - Words come in `chartLabels` (sparklineSummary).
 * - Accessibility: `role="img"` named by a spoken summary of the shape (`label`, first and last value, high and low); the numbers themselves live in the figure beside it.
 */
export function Sparkline({ label, values, formatValue, locale, className, chartLabels }: SparklineProps) {
  chartLabels = useLabels('Chart', chartLabels)
  locale = useLocale(locale)
  if (values.length < 2) return null
  const format = formatValue ?? defaultFormat(locale)
  const min = Math.min(...values)
  const max = Math.max(...values)
  const x = scaleLinear([0, values.length - 1], [1, 99])
  const y = scaleLinear([min, max], [29, 3])
  const d = values.map((value, index) => `${index === 0 ? 'M' : 'L'}${x(index).toFixed(2)},${y(value).toFixed(2)}`).join('')
  return (
    <svg
      data-slot="sparkline"
      role="img"
      aria-label={
        chartLabels?.sparklineSummary?.(label, format(values[0]!), format(values.at(-1)!), format(max), format(min)) ??
        `${label}: from ${format(values[0]!)} to ${format(values.at(-1)!)}, high ${format(max)}, low ${format(min)}`
      }
      viewBox="0 0 100 32"
      preserveAspectRatio="none"
      className={cn('block h-8 w-full overflow-visible', className)}
    >
      <path d={d} vectorEffect="non-scaling-stroke" className="fill-none stroke-primary stroke-2 [stroke-linecap:round] [stroke-linejoin:round]" />
    </svg>
  )
}

export interface BarChartProps extends ChartStateProps {
  data: { label: string; value: number }[]
  /** Heads the label column of the table view. */
  labelHeading?: string
  /** Heads the value column of the table view. */
  valueHeading?: string
}

/**
 * Compares categories or time buckets as horizontal bars from zero, each with its value.
 *
 * Rules:
 * - Use it to compare up to about 12 categories or buckets; fold the rest into "Other". Part of a whole is a bar too, never a pie. To show how much of a whole each share is, stack Meters; a BarChart answers which is largest.
 * - Bars start at zero; each row ends with its value. Sort by value unless the order means something (days, steps).
 * - One series, in the brand colour. Hover, a tap or ← → reads a bar, and a tap keeps it until a tap outside; Chart | Table shows the data as a table.
 * - In forced colors (Windows contrast themes) bars take the text colour, the zero line is grey and the row being read gets a Highlight outline.
 * - Loading, error with `onRetry`, and empty are built in.
 * - In right-to-left the plot stays left to right; ← → follow the plot, not the reading direction.
 * - Words come in `chartLabels` (loading, error, retry, emptyTitle, emptyDescription, chart, table, view, barSummary).
 * - Accessibility: The plot is a focusable `group` named by the title and a summary; ← → ↑ ↓, Home and End step through the bars and Esc clears. The bar reached is read from a polite live region and as the group's description. Chart | Table shows the same data as a table; loading and error are `status` text.
 */
export function BarChart({ title, data, formatValue, locale, labelHeading, valueHeading, className, chartLabels, ...state }: BarChartProps) {
  chartLabels = useLabels('Chart', chartLabels)
  locale = useLocale(locale)
  const given = useWords('Chart')
  labelHeading ??= given?.labelHeading ?? 'Label'
  valueHeading ??= given?.valueHeading ?? 'Value'
  const format = formatValue ?? defaultFormat(locale)
  const { active, announce, setActive, touched, pointer, onKeyDown, onFocus, onBlur } = useActivePoint(data.length)
  const liveId = useId()
  const descId = useId()
  const values = data.map((item) => item.value)
  const low = Math.min(0, ...values)
  const high = Math.max(0, ...values)
  const x = scaleLinear([low, high === low ? 1 : high], [0, 100])
  const highest = data.reduce((best, item) => (item.value > best.value ? item : best), data[0] ?? { label: '', value: 0 })
  const lowest = data.reduce((best, item) => (item.value < best.value ? item : best), data[0] ?? { label: '', value: 0 })

  const table = (
    <Table aria-label={title}>
      <TableHeader><TableRow><TableHead>{labelHeading}</TableHead><TableHead numeric>{valueHeading}</TableHead></TableRow></TableHeader>
      <TableBody>{data.map((item, index) => <TableRow key={index}><TableCell>{item.label}</TableCell><TableCell numeric>{format(item.value)}</TableCell></TableRow>)}</TableBody>
    </Table>
  )

  return (
    <ChartFrame title={title} className={className} chartLabels={chartLabels} empty={data.length === 0} table={table} {...state}>
      <div
        role="group"
        tabIndex={0}
        aria-label={
          chartLabels?.barSummary?.(title, `${highest.label} ${format(highest.value)}`, `${lowest.label} ${format(lowest.value)}`) ??
          `${title}: highest ${highest.label} ${format(highest.value)}, lowest ${lowest.label} ${format(lowest.value)}`
        }
        aria-describedby={descId}
        onKeyDown={onKeyDown}
        onFocus={onFocus}
        onBlur={onBlur}
        {...pointer}
        className={cn('relative grid gap-0.5 rounded-md', focusRing)}
      >
        {data.map((item, index) => {
          const start = Math.min(x(0), x(item.value))
          const width = Math.abs(x(item.value) - x(0))
          return (
            <div
              key={index}
              data-slot="bar-row"
              data-active={active === index || undefined}
              onPointerEnter={() => setActive(index)}
              onPointerDown={(event) => {
                touched.current = event.currentTarget.parentElement
                setActive(index)
              }}
              className={cn('grid h-8 grid-cols-[minmax(4rem,30%)_minmax(0,1fr)_auto] items-center gap-3 rounded-sm px-1', active === index && 'bg-surface-2')}
            >
              <span className="truncate text-small text-fg-muted">{item.label}</span>
              <span className="relative h-4">
                <span
                  aria-hidden="true"
                  data-slot="bar"
                  className={cn('absolute inset-y-0 bg-primary', item.value < 0 ? 'rounded-l-sm' : 'rounded-r-sm')}
                  style={{ left: `${start}%`, width: `${width}%` }}
                />
                {low < 0 && <span aria-hidden="true" data-slot="bar-zero" className="absolute inset-y-[-4px] w-px bg-border-strong" style={{ left: `${x(0)}%` }} />}
                {active === index && (
                  <ChartTooltip x={`${item.value < 0 ? start : start + width}%`} y={-4}>
                    <p className="font-medium">{item.label}</p>
                    <p className="tabular-nums">{format(item.value)}</p>
                  </ChartTooltip>
                )}
              </span>
              <span className="text-small tabular-nums text-fg">{format(item.value)}</span>
            </div>
          )
        })}
        <span id={descId} hidden>{active !== undefined && data[active] && `${data[active].label} ${format(data[active].value)}`}</span>
        <span id={liveId} aria-live="polite" className="sr-only">
          {announce && active !== undefined && data[active] && `${data[active].label} ${format(data[active].value)}`}
        </span>
      </div>
    </ChartFrame>
  )
}

export interface LineSeries {
  name: string
  /** One value per label; `null` where there is no data (the line breaks). */
  values: (number | null)[]
}

export interface LineChartProps extends ChartStateProps {
  /** The x-axis labels, oldest first, one per value. The component's own words go in `chartLabels`. */
  labels: string[]
  /** Up to 4 series; colour follows the order. */
  series: LineSeries[]
  /** Heads the label column of the table view. */
  labelHeading?: string
}

/**
 * A trend over time as one to four lines on one axis.
 * It lays out by its own width; text keeps its size.
 *
 * Rules:
 * - Use it for change over time, up to 4 series. More: fold into "Other" or split into small multiples. Never two y-axes.
 * - One series uses the brand colour and needs no legend. Two to four take the chart palette in order, with a legend and, from 480px wide, a label at each line's end; colour follows the series, never its rank.
 * - In forced colors (Windows contrast themes) hues are given up: lines and text take the text colour, the grid is grey, and each of two to four series has its own dash pattern, shown in the legend and tooltip too.
 * - Missing values are `null`: the line breaks there instead of dropping to zero.
 * - Hover, a tap or ← → reads every series at a point, and a tap keeps it until a tap outside; Chart | Table shows the data as a table. Loading, error with `onRetry`, and empty are built in.
 * - In right-to-left the plot stays left to right; ← → follow the plot, not the reading direction.
 * - Words come in `chartLabels` (loading, error, retry, emptyTitle, emptyDescription, chart, table, legend, noData, view, lineSummary).
 * - Accessibility: The plot is a focusable `group` named by a summary of the series; ← → ↑ ↓, Home and End step through the points and Esc clears, reading every series at the point in a polite live region. Chart | Table shows the same data as a table; the legend is a labelled list; loading and error are `status` text.
 */
export function LineChart({ title, labels, series, formatValue, locale, labelHeading, className, chartLabels, ...state }: LineChartProps) {
  chartLabels = useLabels('Chart', chartLabels)
  locale = useLocale(locale)
  const given = useWords('Chart')
  labelHeading ??= given?.labelHeading ?? 'Label'
  const format = formatValue ?? defaultFormat(locale)
  const [ref, width] = useWidth()
  const { active, announce, setActive, touched, pointer, onKeyDown, onFocus, onBlur } = useActivePoint(labels.length)
  const liveId = useId()
  const descId = useId()
  const lines = series.slice(0, 4)
  const several = lines.length > 1
  const all = lines.flatMap((line) => line.values.filter((value): value is number => value !== null))
  const narrow = width > 0 && width < 480
  const height = narrow ? 180 : 240
  const ticks = all.length > 0 ? niceTicks(Math.min(...all), Math.max(...all)) : [0, 1]
  const directLabels = several && !narrow
  const labelRoom = directLabels ? Math.max(...lines.map((line) => line.name.length)) * 7 + 12 : 8
  const left = Math.max(...ticks.map((tick) => format(tick).length)) * 7 + 12
  const plot = { left, right: Math.max(left + 40, width - labelRoom), top: 8, bottom: height - 24 }
  const x = scaleLinear([0, Math.max(1, labels.length - 1)], [plot.left, plot.right])
  const y = scaleLinear([ticks[0]!, ticks.at(-1)!], [plot.bottom, plot.top])
  const fit = Math.max(2, Math.min(narrow ? 3 : 6, Math.floor((plot.right - plot.left) / 72)))
  const every = Math.ceil(labels.length / fit)
  const shownLabels = labels.map((_, index) => index === labels.length - 1 || (index % every === 0 && labels.length - 1 - index >= every))
  const latest = lines.map((line) => {
    const index = line.values.findLastIndex((value) => value !== null)
    return { name: line.name, index, value: line.values[index] ?? null }
  })
  const summary = (chartLabels?.lineSummary ?? defaultLineSummary)(
    title,
    lines.map((line) => line.name),
    labels[0] ?? '',
    labels.at(-1) ?? '',
    latest.map((point) => ({ name: point.name, value: point.value === null ? null : format(point.value) })),
  )

  const readAt = (event: PointerEvent) => {
    const offset = event.clientX - event.currentTarget.getBoundingClientRect().left
    const step = labels.length > 1 ? (plot.right - plot.left) / (labels.length - 1) : 1
    setActive(Math.min(labels.length - 1, Math.max(0, Math.round((offset - plot.left) / step))))
  }

  const path = (values: (number | null)[]) =>
    values.reduce((d, value, index) => (value === null ? `${d} ` : `${d}${d === '' || d.endsWith(' ') ? 'M' : 'L'}${x(index).toFixed(1)},${y(value).toFixed(1)}`), '').replace(/\s+/g, '')

  const table = (
    <Table aria-label={title}>
      <TableHeader>
        <TableRow><TableHead>{labelHeading}</TableHead>{lines.map((line) => <TableHead key={line.name} numeric>{line.name}</TableHead>)}</TableRow>
      </TableHeader>
      <TableBody>
        {labels.map((label, index) => (
          <TableRow key={index}>
            <TableCell>{label}</TableCell>
            {lines.map((line) => <TableCell key={line.name} numeric>{line.values[index] === null ? '–' : format(line.values[index]!)}</TableCell>)}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )

  const readout = active !== undefined && (
    <>
      <p className="font-medium">{labels[active]}</p>
      {lines.map((line, index) => (
        <p key={line.name} className="flex items-center gap-2">
          {several && <span aria-hidden="true" data-slot="chart-swatch" data-series={index + 1} className={cn('size-2 rounded-full', swatches[index])} />}
          <span className="text-fg-muted">{line.name}</span>
          <span className="ms-auto ps-3 tabular-nums">{line.values[active] === null ? (chartLabels?.noData ?? 'No data') : format(line.values[active]!)}</span>
        </p>
      ))}
    </>
  )

  return (
    <ChartFrame title={title} className={className} chartLabels={chartLabels} empty={all.length === 0} table={table} {...state}>
      <div className="grid gap-2">
        <div
          ref={ref}
          role="group"
          tabIndex={0}
          aria-label={summary}
          aria-describedby={descId}
          onKeyDown={onKeyDown}
          onFocus={onFocus}
          onBlur={onBlur}
          {...pointer}
          onPointerDown={(event) => {
            touched.current = event.currentTarget
            readAt(event)
          }}
          onPointerMove={readAt}
          className={cn('relative rounded-md', focusRing)}
        >
          {width > 0 && (
            <svg aria-hidden="true" width={width} height={height} className="block overflow-visible [direction:ltr]">
              {ticks.map((tick) => (
                <g key={tick}>
                  <line data-slot="grid-line" x1={plot.left} x2={plot.right} y1={y(tick)} y2={y(tick)} className={tick === 0 && ticks[0]! < 0 ? 'stroke-border-strong' : 'stroke-border'} />
                  <text data-slot="y-label" x={plot.left - 8} y={y(tick)} dy="0.32em" textAnchor="end" className="fill-fg-muted text-caption tabular-nums">{format(tick)}</text>
                </g>
              ))}
              {labels.map((label, index) =>
                shownLabels[index] ? (
                  <text key={index} data-slot="x-label" x={x(index)} y={height - 6} textAnchor={index === 0 ? 'start' : index === labels.length - 1 ? 'end' : 'middle'} className="fill-fg-muted text-caption">
                    {label}
                  </text>
                ) : null,
              )}
              {active !== undefined && <line data-slot="crosshair" x1={x(active)} x2={x(active)} y1={plot.top} y2={plot.bottom} className="stroke-border-strong" />}
              {lines.map((line, index) => (
                <path key={line.name} data-slot="line-series" data-series={several ? index + 1 : undefined} d={path(line.values)} className={cn('fill-none stroke-2 [stroke-linecap:round] [stroke-linejoin:round]', several ? strokes[index] : 'stroke-primary')} />
              ))}
              {lines.map((line, index) =>
                line.values.map((value, point) =>
                  value === null || line.values[point - 1] != null || line.values[point + 1] != null ? null : (
                    <circle key={`${line.name}-${point}`} data-slot="line-dot" cx={x(point)} cy={y(value)} r={3} className={cn('stroke-none', several ? fills[index] : 'fill-primary')} />
                  ),
                ),
              )}
              {directLabels &&
                latest.map((point, index) =>
                  point.value === null ? null : (
                    <text key={point.name} data-slot="line-label" x={x(point.index) + 8} y={y(point.value)} dy="0.32em" className="fill-fg text-caption">
                      {point.name}
                    </text>
                  ),
                )}
              {active !== undefined &&
                lines.map((line, index) =>
                  line.values[active] === null ? null : (
                    <circle key={line.name} data-slot="active-dot" cx={x(active)} cy={y(line.values[active]!)} r={4} className={cn('stroke-surface stroke-2', several ? fills[index] : 'fill-primary')} />
                  ),
                )}
            </svg>
          )}
          {active !== undefined && <ChartTooltip x={x(active)} y={plot.top}>{readout}</ChartTooltip>}
          <span id={descId} hidden>{readout}</span>
          <span id={liveId} aria-live="polite" className="sr-only">{announce && readout}</span>
        </div>
        {several && (
          <ul aria-label={chartLabels?.legend ?? 'Legend'} className="flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-small text-fg-muted">
            {lines.map((line, index) => (
              <li key={line.name} className="flex items-center gap-1.5">
                <span aria-hidden="true" data-slot="chart-swatch" data-series={index + 1} className={cn('size-2.5 rounded-full', swatches[index])} />
                {line.name}
              </li>
            ))}
          </ul>
        )}
      </div>
    </ChartFrame>
  )
}

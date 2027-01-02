import { ArrowDown, ArrowUp, ChevronRight, ChevronsUpDown } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'
import { cn } from '../../lib/cn.js'
import { Skeleton } from '../skeleton/skeleton.js'
import { focusRing } from '../../lib/focus.js'
import { useLabels, useWords } from '../../lib/language.js'
import { Button } from '../button/button.js'
import { Checkbox, type CheckboxProps } from '../checkbox/checkbox.js'

export type TableProps = ComponentProps<'div'> & {
  /** Keeps the header visible while the body scrolls; set `maxHeight` too. */
  stickyHeader?: boolean
  /** Height above which the body scrolls vertically: a number of px or any CSS length. */
  maxHeight?: number | string
} & ({ 'aria-label': string; 'aria-labelledby'?: never } | { 'aria-labelledby': string; 'aria-label'?: never })

/**
 * Rules:
 * - Presentation only. Sorting, filtering and data loading stay in each product; the table shows the sort direction and the selection.
 * - Selecting rows swaps the toolbar for bulk actions in the same slot (TableToolbar), so the table never moves.
 * - The header stays visible while the body scrolls (`stickyHeader` with `maxHeight`).
 * - A row that opens a record has one Link, on the cell that names the record (its name, or an ID such as an order number); a click anywhere else on the row does nothing, and every other action stays in the ⋯ menu. Give the record an address, one that opens in a Dialog or Sheet too; keep it in state only where no lasting address exists. Where the rows show as a List, the whole item is that link.
 * - Row actions sit in the last column behind a ⋯ menu.
 * - After a row is removed, the page moves focus to the next row's first control, else the previous row's, else the TableEmpty action or the table region; the menu or dialog trigger it would return to left with the row.
 * - Amounts, counts and other numbers: `numeric` on the TableHead and on its TableCells, so the column and its header align right.
 * - Filters above the table: a FilterBar in ListLayout's `toolbar`; it folds its filters into "Filters (n)" below 480px.
 * - The wrapper scrolls, so it is a focusable region that needs an accessible name (`aria-label` or `aria-labelledby`).
 * - While the data loads, TableLoading fills the body with skeleton rows, so the headers stay.
 * - No results after a search or filter: a TableEmpty row holding an EmptyState, so the headers stay. Nothing yet (first use): an EmptyState in place of the table.
 * - Row selection is the first column: TableSelectHead and TableSelectCell. The product keeps the selection; filtering to zero rows clears it.
 * - A row that holds more (an order's line items) opens a TableDetailRow under it with a TableExpandCell; the detail spans every column. Child rows in the same columns (a tree table) are not supported.
 * - In forced colors (Windows contrast themes) a selected row shows a Highlight bar at its start.
 * - Accessibility: the wrapper is a focusable `region` named by `aria-label` or `aria-labelledby`, so Tab reaches it and the arrow keys scroll it, and the `table` inside has the same name; headers are `th scope="col"`, a sortable one holds a button and sets `aria-sort`; a selected row sets `aria-selected`; the select checkboxes are named ("Select all rows", "Select <row>"); the expand button names its row and sets `aria-expanded` and `aria-controls`, and a closed detail row is `hidden`; TableLoading adds a `role="status"` text; TableToolbar announces the selected count in a polite live region; sort and chevron icons are hidden.
 */
export function Table({ className, stickyHeader, maxHeight, style, children, ...props }: TableProps) {
  return (
    <div
      data-slot="table-wrapper"
      role="region"
      tabIndex={0}
      className={cn(
        'relative w-full overflow-auto rounded-md border border-border',
        focusRing,
        stickyHeader && '[&_thead_th]:sticky [&_thead_th]:top-0 [&_thead_th]:z-1',
        className,
      )}
      style={{ ...(maxHeight ? { maxHeight } : null), ...style }}
      {...props}
    >
      <table data-slot="table" aria-label={props['aria-label']} aria-labelledby={props['aria-labelledby']} className="w-full min-w-140 border-collapse text-body">{children}</table>
    </div>
  )
}

export function TableHeader(props: ComponentProps<'thead'>) {
  return <thead data-slot="table-header" {...props} />
}

export function TableBody(props: ComponentProps<'tbody'>) {
  return <tbody data-slot="table-body" {...props} />
}

export interface TableRowProps extends ComponentProps<'tr'> {
  selected?: boolean
}

export function TableRow({ className, selected, ...props }: TableRowProps) {
  return (
    <tr
      data-slot="table-row"
      data-state={selected ? 'selected' : undefined}
      aria-selected={selected || undefined}
      className={cn(
        'transition-colors hover:bg-surface-2 [tbody_&:last-child>td]:border-b-0',
        selected && 'bg-primary-soft hover:bg-primary-soft [&_[data-slot=link]]:text-primary-soft-fg',
        className,
      )}
      {...props}
    />
  )
}

export interface TableHeadProps extends ComponentProps<'th'> {
  /** Current direction; `false` for a sortable column that is not sorted. Omit for a plain column. */
  sort?: 'ascending' | 'descending' | false
  onSort?: () => void
  /** Right aligned, over a column of `numeric` cells. */
  numeric?: boolean
}

export function TableHead({ className, sort, onSort, numeric, children, ...props }: TableHeadProps) {
  const sortable = sort !== undefined || onSort !== undefined
  const Icon = sort === 'ascending' ? ArrowUp : sort === 'descending' ? ArrowDown : ChevronsUpDown
  return (
    <th
      data-slot="table-head"
      scope="col"
      aria-sort={sortable ? (sort || 'none') : undefined}
      className={cn(
        'h-control whitespace-nowrap border-b border-border bg-surface-2 px-3 text-caption text-fg-muted',
        numeric ? 'text-end' : 'text-start',
        className,
      )}
      {...props}
    >
      {onSort ? (
        <Button variant="ghost" size="sm" className="-ms-2.5 text-caption text-fg-muted" onClick={onSort}>
          {children}
          <Icon aria-hidden className={cn(!sort && 'opacity-60')} />
        </Button>
      ) : children}
    </th>
  )
}

export interface TableCellProps extends ComponentProps<'td'> {
  /** Tabular figures, right aligned. */
  numeric?: boolean
}

export function TableCell({ className, numeric, ...props }: TableCellProps) {
  return (
    <td
      data-slot="table-cell"
      className={cn('h-[calc(var(--control-h)+8px)] border-b border-border px-3', numeric && 'text-end tabular-nums', className)}
      {...props}
    />
  )
}

export interface TableEmptyProps extends ComponentProps<'td'> {
  /** The number of columns, so the row spans the whole table. */
  colSpan: number
}

/** A full-width body row for "no results": put one EmptyState inside; its border is removed. */
export function TableEmpty({ className, ...props }: TableEmptyProps) {
  return (
    <TableRow className="hover:bg-transparent">
      <td data-slot="table-empty" className={cn('p-0 [&_[data-slot=empty-state]]:border-0', className)} {...props} />
    </TableRow>
  )
}

export interface TableLoadingProps {
  /** The number of columns, like TableEmpty's `colSpan`. */
  colSpan: number
  rows?: number
  /** Said to screen readers while the rows load. */
  label?: string
}

/** Skeleton rows in place of the body while the data loads, with a status for screen readers. */
export function TableLoading({ colSpan, rows = 5, label }: TableLoadingProps) {
  const given = useWords('TableLoading')
  label ??= given?.label ?? 'Loading'
  return Array.from({ length: rows }, (_, row) => (
    <TableRow key={row} data-slot="table-loading" className="hover:bg-transparent">
      {Array.from({ length: colSpan }, (_, column) => (
        <TableCell key={column}>
          {row === 0 && column === 0 && <span role="status" className="sr-only">{label}</span>}
          <Skeleton className={column === 0 ? 'w-3/4' : 'w-1/2'} />
        </TableCell>
      ))}
    </TableRow>
  ))
}

export interface TableExpandCellProps extends Omit<ComponentProps<'td'>, 'children'> {
  /** The accessible name, naming the row: "Line items of ORD-1021". */
  label: string
  expanded: boolean
  onExpandedChange: (expanded: boolean) => void
  /** The `id` of the TableDetailRow it opens. */
  controls: string
}

/** A chevron button that opens the row's TableDetailRow; the chevron turns when open and mirrors in RTL inside DirectionProvider. */
export function TableExpandCell({ label, expanded, onExpandedChange, controls, className, ...props }: TableExpandCellProps) {
  return (
    <td data-slot="table-expand-cell" className={cn('w-10 border-b border-border pe-0 ps-2', className)} {...props}>
      <Button variant="ghost" size="sm" iconOnly aria-label={label} aria-expanded={expanded} aria-controls={controls} onClick={() => onExpandedChange(!expanded)}>
        <ChevronRight aria-hidden className={cn('transition-transform duration-(--duration-150) ease-(--ease-standard)', expanded ? 'rotate-90' : 'rtl:rotate-180')} />
      </Button>
    </td>
  )
}

export interface TableDetailRowProps extends Omit<ComponentProps<'tr'>, 'id'> {
  /** Matches the TableExpandCell's `controls`. */
  id: string
  open: boolean
  /** The number of columns, so the detail spans the whole table. */
  colSpan: number
}

/** The detail under a row: hidden until its TableExpandCell opens it, then it fades in. */
export function TableDetailRow({ id, open, colSpan, className, children, ...props }: TableDetailRowProps) {
  return (
    <tr id={id} data-slot="table-detail" hidden={!open} className={cn('bg-surface-2/50', className)} {...props}>
      <td colSpan={colSpan} className="animate-float-in border-b border-border px-3 py-3 ps-12">{children}</td>
    </tr>
  )
}

type SelectProps = Omit<CheckboxProps, 'label' | 'description' | 'aria-label'>

export interface TableSelectHeadProps extends SelectProps {
  /** The accessible name of the select-all checkbox. */
  label?: string
}

/** The select-all header cell. Pass `checked="indeterminate"` when some rows are selected. */
export function TableSelectHead({ label, className, ...props }: TableSelectHeadProps) {
  const given = useWords('TableSelectHead')
  label ??= given?.label ?? 'Select all rows'
  return (
    <th data-slot="table-select-head" className={cn('h-control w-10 border-b border-border bg-surface-2 pe-0 ps-3 text-start', className)}>
      <Checkbox aria-label={label} {...props} />
    </th>
  )
}

export interface TableSelectCellProps extends SelectProps {
  /** The accessible name, naming the row: "Select Anna Weber". */
  label: string
}

export function TableSelectCell({ label, className, ...props }: TableSelectCellProps) {
  return (
    <td data-slot="table-select-cell" className={cn('w-10 border-b border-border pe-0 ps-3', className)}>
      <Checkbox aria-label={label} {...props} />
    </td>
  )
}

export interface TableToolbarLabels {
  selected?: (count: number) => string
}

export interface TableToolbarProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** Default content, for example a row count and a filter button. */
  children?: ReactNode
  selectedCount?: number
  /** Shown in place of `children` while `selectedCount > 0`. When a bulk action clears the selection its button unmounts: the caller moves focus (for example to the select-all checkbox). */
  bulkActions?: ReactNode
  /** Replaces the fixed word: `selected`. */
  labels?: TableToolbarLabels
}

/**
 * Rules:
 * - Words come in `labels` (selected: the count shown while rows are selected).
 * - In forced colors (Windows contrast themes) the toolbar band has an edge.
 */
export function TableToolbar({ className, children, selectedCount = 0, bulkActions, labels, ...props }: TableToolbarProps) {
  labels = useLabels('TableToolbar', labels)
  const bulk = selectedCount > 0
  const selectedText = labels?.selected?.(selectedCount) ?? `${selectedCount} selected`
  return (
    <div
      data-slot="table-toolbar"
      className={cn(
        'flex min-h-[calc(var(--control-h)+6px)] items-center gap-2 rounded-md py-1.5 pe-2 ps-3 text-small',
        bulk ? 'bg-primary-soft font-medium text-primary-soft-fg' : 'bg-surface-2 text-fg-muted',
        className,
      )}
      {...props}
    >
      <span className="sr-only" aria-live="polite">{bulk ? selectedText : ''}</span>
      {bulk ? (
        <>
          <span aria-hidden className="me-auto">{selectedText}</span>
          {bulkActions}
        </>
      ) : children}
    </div>
  )
}

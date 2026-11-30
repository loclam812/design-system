import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'
import { cn } from '../../lib/cn.js'
import { Button } from '../button/button.js'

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
 * - Row actions sit in the last column behind a ⋯ menu.
 * - Filters above the table: below 480px the search takes a full row and the filters share the next row equally; no fixed widths there.
 * - The wrapper scrolls, so it is a focusable region that needs an accessible name (`aria-label` or `aria-labelledby`).
 * - Inside the wrapper, an EmptyState needs `className="border-0"`.
 */
export function Table({ className, stickyHeader, maxHeight, style, children, ...props }: TableProps) {
  return (
    <div
      data-slot="table-wrapper"
      role="region"
      tabIndex={0}
      className={cn(
        'relative w-full overflow-auto rounded-md border border-border focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring',
        stickyHeader && '[&_thead_th]:sticky [&_thead_th]:top-0 [&_thead_th]:z-1',
        className,
      )}
      style={{ ...(maxHeight ? { maxHeight } : null), ...style }}
      {...props}
    >
      <table data-slot="table" className="w-full min-w-140 border-collapse text-body">{children}</table>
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
        'hover:bg-surface-2 [tbody_&:last-child>td]:border-b-0',
        selected && 'bg-primary-soft hover:bg-primary-soft',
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
}

export function TableHead({ className, sort, onSort, children, ...props }: TableHeadProps) {
  const sortable = sort !== undefined || onSort !== undefined
  const Icon = sort === 'ascending' ? ArrowUp : sort === 'descending' ? ArrowDown : ChevronsUpDown
  return (
    <th
      data-slot="table-head"
      scope="col"
      aria-sort={sortable ? (sort || 'none') : undefined}
      className={cn(
        'h-control whitespace-nowrap border-b border-border bg-surface-2 px-3 text-left text-caption text-fg-muted',
        className,
      )}
      {...props}
    >
      {onSort ? (
        <Button variant="ghost" size="sm" className="-ml-2.5 text-caption text-fg-muted" onClick={onSort}>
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
      className={cn('h-[calc(var(--control-h)+8px)] border-b border-border px-3', numeric && 'text-right tabular-nums', className)}
      {...props}
    />
  )
}

export interface TableToolbarProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** Default content, for example a row count and a filter button. */
  children?: ReactNode
  selectedCount?: number
  /** Shown in place of `children` while `selectedCount > 0`. When a bulk action clears the selection its button unmounts: the caller moves focus (for example to the select-all checkbox). */
  bulkActions?: ReactNode
}

export function TableToolbar({ className, children, selectedCount = 0, bulkActions, ...props }: TableToolbarProps) {
  const bulk = selectedCount > 0
  return (
    <div
      data-slot="table-toolbar"
      className={cn(
        'flex min-h-[calc(var(--control-h)+6px)] items-center gap-2 rounded-md py-1.5 pr-2 pl-3 text-small',
        bulk ? 'bg-primary-soft font-medium text-primary-soft-fg' : 'bg-surface-2 text-fg-muted',
        className,
      )}
      {...props}
    >
      <span className="sr-only" aria-live="polite">{bulk ? `${selectedCount} selected` : ''}</span>
      {bulk ? (
        <>
          <span aria-hidden className="mr-auto">{selectedCount} selected</span>
          {bulkActions}
        </>
      ) : children}
    </div>
  )
}

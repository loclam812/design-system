import { Slot } from 'radix-ui'
import { type ComponentProps, type KeyboardEvent, type ReactNode, useLayoutEffect, useRef } from 'react'
import { cn } from '../../lib/cn.js'
import { focusRingInset } from '../../lib/focus.js'

export interface SplitLayoutProps extends Omit<ComponentProps<'div'>, 'title'> {
  /** Names the list pane for screen readers, for example "Review queue". */
  listLabel: string
  /** The list title with its count and a search; it stays put while the rows scroll. */
  listHeader?: ReactNode
  /** A SplitList of SplitListItems. */
  list: ReactNode
  /** Whether a record is open; below 768px it decides which one pane shows. */
  detailOpen: boolean
  /** A "Back to …" link to the list, shown above the record only when one pane shows. */
  back?: ReactNode
}

/**
 * A queue beside the record people work on: a list pane and a detail pane, each scrolling on its own.
 * It collapses by its own width (the `@container/split`): below 768px one pane shows. Each pane is a container too, so its content lays out by the pane's width.
 *
 * Rules:
 * - Use it when people work through many records one after another and act on each (a review queue, an inbox). To find one record, use ListLayout and a detail page.
 * - The page h1 sits outside both panes (visually hidden with `sr-only` when the list title repeats it), so it stays when one pane shows; the list title is an h2 and the record title an h2.
 * - `list` holds a SplitList of SplitListItems, links that put the record in the URL; `listHeader` holds the title with the count and a search. The list pane is 320px wide; the detail takes the rest.
 * - `children` is the open record, or an EmptyState ("Choose an item to review it") when none is open; never open the first row by itself. With an empty queue, render no children: the list then takes the full width with its own EmptyState.
 * - The page moves focus, not the component: after choosing a row, focus the record heading; after Back (below 768px), focus the open row, which stays marked. The list is one Tab stop; the arrow keys, Home and End move between rows.
 * - With a filter on, the next record comes from the rows shown; when the open record is outside the filter, say so above it; when no row matches, show an EmptyState with Clear filter, which moves focus to the search.
 * - Below 768px one pane shows: the list, or the record when `detailOpen`. Pass the "Back to …" link in `back`, for example `<Link href="#inbox">Back to inbox</Link>`; the frame shows it only then.
 * - An action that removes the record from the list opens the next one, moves focus to its heading and shows a toast; after the last one, the list shows its EmptyState.
 * - The record pane reads and acts; editing opens a Dialog or the form page, so moving to another row never loses input.
 * - In forced colors (Windows contrast themes) the open SplitListItem shows a Highlight bar at its start.
 * - Accessibility: The list pane is a `section` (region) named by `listLabel`; SplitList is a `ul` of links, one Tab stop (the open row, else the first), where ↑ ↓ Home End move between rows and the open row has `aria-current="page"`; below 768px the pane that is not shown is `display: none`, so it leaves the tab order and the accessibility tree; the component does not move focus to the record heading or back to the row, the page does.
 */
export function SplitLayout({ listLabel, listHeader, list, detailOpen, back, className, children, ...props }: SplitLayoutProps) {
  return (
    <div data-slot="split-layout" data-detail={detailOpen ? 'open' : 'closed'} className={cn('group/split @container/split h-full min-h-0', className)} {...props}>
      <div className="grid h-full min-h-0 grid-cols-[20rem_minmax(0,1fr)] @max-[768px]/split:grid-cols-1 has-[>[data-slot=split-layout-detail]:empty]:grid-cols-1">
        <section
          aria-label={listLabel}
          className="@container flex min-h-0 flex-col border-e border-border bg-surface @max-[768px]/split:border-e-0 group-data-[detail=open]/split:@max-[768px]/split:hidden"
        >
          {listHeader && <div data-slot="split-layout-list-header" className="grid gap-3 border-b border-border p-4">{listHeader}</div>}
          <div data-slot="split-layout-rows" className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2">{list}</div>
        </section>
        <div data-slot="split-layout-detail" className="@container min-h-0 overflow-y-auto overscroll-contain empty:hidden group-data-[detail=closed]/split:@max-[768px]/split:hidden">
          {back && children ? <div data-slot="split-layout-back" className="hidden px-6 pt-4 @max-[768px]/split:block @max-[640px]:px-4">{back}</div> : null}
          {children}
        </div>
      </div>
    </div>
  )
}

const keyTargets: Record<string, (index: number, last: number) => number> = {
  ArrowDown: (index) => index + 1,
  ArrowUp: (index) => index - 1,
  Home: () => 0,
  End: (_, last) => last,
}

/** The rows of a SplitLayout queue: one Tab stop (the open row, or the first), moved with the arrow keys, Home and End. */
export function SplitList({ className, onKeyDown, ...props }: Omit<ComponentProps<'ul'>, 'ref'>) {
  const ref = useRef<HTMLUListElement>(null)
  const rows = () => [...(ref.current?.querySelectorAll<HTMLElement>('[data-slot=split-list-item]') ?? [])]
  const stopAt = (stop: HTMLElement | undefined) => rows().forEach((row) => (row.tabIndex = row === stop ? 0 : -1))

  useLayoutEffect(() => {
    const all = rows()
    stopAt(all.find((row) => row.getAttribute('aria-current') === 'page') ?? all[0])
  })

  function move(event: KeyboardEvent<HTMLUListElement>) {
    onKeyDown?.(event)
    const all = rows()
    const index = all.indexOf(event.target as HTMLElement)
    const target = all[keyTargets[event.key]?.(index, all.length - 1) ?? -1]
    if (index === -1 || !target) return
    event.preventDefault()
    stopAt(target)
    target.focus()
  }

  return <ul ref={ref} data-slot="split-list" onKeyDown={move} className={cn('grid list-none grid-cols-[minmax(0,1fr)] gap-0.5 p-0', className)} {...props} />
}

export interface SplitListItemProps extends Omit<ComponentProps<'a'>, 'title'> {
  title: ReactNode
  /** One line under the title, such as the test and the time. */
  meta?: ReactNode
  /** One Badge on the right of the title, such as a status. */
  badge?: ReactNode
  /** The record that is open; marked `aria-current="page"`. */
  current?: boolean
  /** Render through the child element, for example a router Link. */
  asChild?: boolean
}

/**
 * Rules:
 * - One title, one meta line and at most one Badge; the title truncates, never wraps the row taller.
 * - Mark the open record with `current`; keep the row a link so every record has a URL.
 */
export function SplitListItem({ title, meta, badge, current, asChild, className, children, ...props }: SplitListItemProps) {
  const content = (
    <>
      <span className="flex min-w-0 items-center gap-2">
        <span className="min-w-0 flex-1 truncate font-medium">{title}</span>
        {badge}
      </span>
      {meta && <span className="truncate text-small text-fg-muted group-aria-[current=page]/row:text-primary-soft-fg">{meta}</span>}
    </>
  )
  const classes = cn(
    'group/row grid gap-0.5 rounded-md px-3 py-2.5 text-body text-fg no-underline hover:bg-surface-2',
    'aria-[current=page]:bg-primary-soft aria-[current=page]:text-primary-soft-fg',
    focusRingInset,
    className,
  )
  return (
    <li className="min-w-0">
      {asChild ? (
        <Slot.Root data-slot="split-list-item" aria-current={current ? 'page' : undefined} className={classes} {...props}>
          <Slot.Slottable>{children}</Slot.Slottable>
          {content}
        </Slot.Root>
      ) : (
        <a data-slot="split-list-item" aria-current={current ? 'page' : undefined} className={classes} {...props}>
          {content}
        </a>
      )}
    </li>
  )
}

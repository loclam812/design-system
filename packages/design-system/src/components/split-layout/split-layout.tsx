import { Slot } from 'radix-ui'
import type { ComponentProps, ReactNode } from 'react'
import { cn } from '../../lib/cn.js'
import { focusRingInset } from '../../lib/focus.js'

export interface SplitLayoutProps extends Omit<ComponentProps<'div'>, 'title'> {
  /** Names the list pane for screen readers, for example "Lab results". */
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
 * It collapses by its own width (an `@container`): below 768px one pane shows.
 *
 * Rules:
 * - Use it when people work through many records one after another and act on each (a review queue, an inbox). To find one record, use ListLayout and a detail page.
 * - `list` holds a SplitList of SplitListItems, links that put the record in the URL; `listHeader` holds the title with the count and a search. The list pane is 320px wide; the detail takes the rest.
 * - `children` is the open record, or an EmptyState ("Choose a result to review it") when none is open; never open the first row by itself.
 * - Below 768px one pane shows: the list, or the record when `detailOpen`. Pass the "Back to …" link in `back`, for example `<Button variant="link" asChild>`; the frame shows it only then.
 * - An action that removes the record from the list opens the next one, moves focus to its heading and shows a toast; after the last one, the list shows its EmptyState.
 * - The record pane reads and acts; editing opens a Dialog or the form page, so moving to another row never loses input.
 */
export function SplitLayout({ listLabel, listHeader, list, detailOpen, back, className, children, ...props }: SplitLayoutProps) {
  return (
    <div data-slot="split-layout" data-detail={detailOpen ? 'open' : 'closed'} className={cn('group/split @container h-full min-h-0', className)} {...props}>
      <div className="grid h-full min-h-0 grid-cols-[20rem_minmax(0,1fr)] @max-[767px]:grid-cols-1">
        <section
          aria-label={listLabel}
          className="flex min-h-0 flex-col border-r border-border bg-surface @max-[767px]:border-r-0 group-data-[detail=open]/split:@max-[767px]:hidden"
        >
          {listHeader && <div data-slot="split-layout-list-header" className="grid gap-3 border-b border-border p-4">{listHeader}</div>}
          <div data-slot="split-layout-rows" className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2">{list}</div>
        </section>
        <div data-slot="split-layout-detail" className="min-h-0 overflow-y-auto overscroll-contain group-data-[detail=closed]/split:@max-[767px]:hidden">
          {back && <div data-slot="split-layout-back" className="hidden px-6 pt-4 @max-[767px]:block @max-[640px]:px-4">{back}</div>}
          {children}
        </div>
      </div>
    </div>
  )
}

export function SplitList({ className, ...props }: ComponentProps<'ul'>) {
  return <ul data-slot="split-list" className={cn('grid list-none gap-0.5 p-0', className)} {...props} />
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
    <li>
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

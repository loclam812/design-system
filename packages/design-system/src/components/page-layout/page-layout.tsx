import type { ComponentProps, ReactNode } from 'react'
import { cn } from '../../lib/cn.js'
import { ActionBar } from '../form-section/form-section.js'
import { Page } from '../page/page.js'

export interface ListLayoutProps extends Omit<ComponentProps<'div'>, 'title'> {
  /** A PageHeader with the list name and its one primary action. */
  header: ReactNode
  /** Search first, then filters: an InputGroup, SegmentedControl or Select. */
  toolbar?: ReactNode
  /** The count under the table, for example "8 of 24 appointments". */
  summary?: ReactNode
  /** A Pagination, right of the summary. */
  pagination?: ReactNode
}

/**
 * The frame of a list page: header, toolbar, the table (children) and a footer with the count and pagination.
 *
 * Rules:
 * - Put the search first in `toolbar`; it grows up to 320px, and filters follow it. Below 480px the search takes a full row and the filters share the next row equally.
 * - Children are the Table. When a search or filter matches nothing, keep the Table and put a TableEmpty in its body; an EmptyState replaces the Table only when there is nothing yet (first use).
 * - Show `summary` and `pagination` only when there are rows; leave them out for an empty result.
 */
export function ListLayout({ header, toolbar, summary, pagination, className, children, ...props }: ListLayoutProps) {
  return (
    <Page data-slot="list-layout" className={className} {...props}>
      {header}
      {toolbar ? (
        <div
          data-slot="list-layout-toolbar"
          className="flex flex-wrap items-center gap-2 [&>:first-child]:max-w-xs [&>:first-child]:flex-1 @max-[480px]:[&>*]:flex-1 @max-[480px]:[&>:first-child]:max-w-none @max-[480px]:[&>:first-child]:basis-full"
        >
          {toolbar}
        </div>
      ) : null}
      {children}
      {summary || pagination ? (
        <div data-slot="list-layout-footer" className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-small text-fg-muted">{summary}</span>
          {pagination}
        </div>
      ) : null}
    </Page>
  )
}

export interface FormLayoutProps extends Omit<ComponentProps<'form'>, 'title'> {
  /** A PageHeader with the form title. */
  header: ReactNode
  /** Cancel, then the submit button. */
  actions: ReactNode
  /** Save state on the left of the action bar, for example "Unsaved changes". */
  status?: ReactNode
}

/**
 * The frame of a form page: one `<form>` holding the header, the FormSections (children) and a sticky ActionBar.
 *
 * Rules:
 * - Children are FormSections; the frame stacks them 24px apart in a column up to 768px wide.
 * - `actions` holds Cancel (`type="button"`) and one submit button; validation runs in JS, so the form sets `noValidate`.
 * - The action bar sticks to the bottom of the scrolling area, so give the frame a scrolling parent with a height.
 */
export function FormLayout({ header, actions, status, className, children, ...props }: FormLayoutProps) {
  return (
    <form data-slot="form-layout" noValidate className={cn('flex min-h-full flex-col', className)} {...props}>
      <Page className="flex-1">
        {header}
        <div className="grid max-w-3xl gap-6">{children}</div>
      </Page>
      <ActionBar status={status}>{actions}</ActionBar>
    </form>
  )
}

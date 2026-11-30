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

export interface DetailLayoutProps extends Omit<ComponentProps<'div'>, 'title'> {
  /** A PageHeader with a breadcrumb, a leading Avatar when the record is a person, PageHeaderMeta and one primary action. */
  header: ReactNode
  /** Safety-critical Alerts, at most two. */
  alerts?: ReactNode
}

/**
 * The frame of a detail page: header, the safety alerts, then the record's parts (children).
 *
 * Rules:
 * - Children are Tabs, with one Card, one Table or DetailColumns per tab body; a record with one part skips the Tabs.
 * - Safety-critical information goes in `alerts`, above the tabs, never inside one. At most two Alerts; they stack 16px apart.
 * - Keep the record identifiers that lists show in the header meta, and always give a breadcrumb back to the list.
 * - While loading, show Skeletons in the shape of the header and two cards, with a `role="status"` text for screen readers; not found, forbidden and errors render a StatePage instead of the frame.
 */
export function DetailLayout({ header, alerts, className, children, ...props }: DetailLayoutProps) {
  return (
    <Page data-slot="detail-layout" className={className} {...props}>
      {header}
      {alerts ? <div data-slot="detail-layout-alerts" className="grid gap-4 empty:hidden">{alerts}</div> : null}
      {children}
    </Page>
  )
}

export interface DetailColumnsProps extends ComponentProps<'div'> {
  /** The side column: a summary Card or other short facts. */
  aside: ReactNode
}

/**
 * A tab body split into a main column (children) and a side column, 3/5 and 2/5 from 768px wide, by the nearest `@container`.
 *
 * Rules:
 * - Below 768px the columns stack with the main column first; the header meta already says who the record is.
 * - Each column stacks its Cards 16px apart.
 */
export function DetailColumns({ aside, className, children, ...props }: DetailColumnsProps) {
  return (
    <div data-slot="detail-columns" className={cn('grid items-start gap-6 @3xl:grid-cols-5', className)} {...props}>
      <div data-slot="detail-columns-main" className="grid min-w-0 gap-4 @3xl:col-span-3">{children}</div>
      <div data-slot="detail-columns-side" className="grid min-w-0 gap-4 @3xl:col-span-2">{aside}</div>
    </div>
  )
}

export interface SettingsLayoutProps extends Omit<ComponentProps<'div'>, 'title'> {
  /** A PageHeader with the page title and how changes are saved. */
  header: ReactNode
}

/**
 * The frame of a settings page: header and the FormSections (children) in a column up to 768px wide, 24px apart.
 *
 * Rules:
 * - Each change applies at once and is confirmed with a toast; there is no form and no Save button. A failed save puts the control back and shows `toast.error` with the reason.
 * - Up to four groups: one FormSection each, on one page. From five groups: Tabs as children, each TabsContent holding FormSections with no extra heading, and the selected tab kept in the URL.
 * - Each row is a SettingRow with one control in FieldControl; a control the person may not change is disabled, and its description says why.
 * - Keep destructive or irreversible actions off the settings page.
 */
export function SettingsLayout({ header, className, children, ...props }: SettingsLayoutProps) {
  return (
    <Page data-slot="settings-layout" className={className} {...props}>
      {header}
      <div
        data-slot="settings-layout-sections"
        className="grid max-w-3xl gap-6 [&>[data-slot=tabs]>[data-slot=tabs-content]]:gap-6 [&>[data-slot=tabs]>[data-slot=tabs-content][data-state=active]]:grid"
      >
        {children}
      </div>
    </Page>
  )
}

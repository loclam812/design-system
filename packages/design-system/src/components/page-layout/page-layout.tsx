import type { ComponentProps, ReactNode } from 'react'
import { cn } from '../../lib/cn.js'
import { ActionBar } from '../form-section/form-section.js'
import { Page } from '../page/page.js'

export interface ListLayoutProps extends Omit<ComponentProps<'div'>, 'title'> {
  /** A PageHeader with the list name and its one primary action. */
  header: ReactNode
  /** Search first, then filters: an InputGroup, SegmentedControl or Select. */
  toolbar?: ReactNode
  /** The count under the table, for example "8 of 24 orders". */
  summary?: ReactNode
  /** A Pagination, right of the summary. */
  pagination?: ReactNode
}

/**
 * The frame of a list page: header, toolbar, the table (children) and a footer with the count and pagination.
 *
 * Rules:
 * - Put a FilterBar alone in `toolbar` when the list has filters; a search with no filters is a SearchField that grows up to 320px. Below 480px the FilterBar folds its filters into "Filters (n)".
 * - Children are the Table. When a search or filter matches nothing, keep the Table and put a TableEmpty in its body; an EmptyState replaces the Table only when there is nothing yet (first use).
 * - Show `summary` and `pagination` only when there are rows; leave them out for an empty result.
 * - Accessibility: The layouts are plain structure with no landmark or role of their own (AppShell supplies `main`); the page title comes from the header's heading. FormLayout renders a native `form`, which is a landmark only when named with `aria-label`; its action bar is a group named "Form actions".
 */
export function ListLayout({ header, toolbar, summary, pagination, className, children, ...props }: ListLayoutProps) {
  return (
    <Page data-slot="list-layout" className={className} {...props}>
      {header}
      {toolbar ? (
        <div
          data-slot="list-layout-toolbar"
          className="flex flex-wrap items-center gap-2 [&>:first-child:not([data-slot=filter-bar])]:max-w-xs [&>:first-child]:flex-1 @max-[480px]:[&>*]:flex-1 @max-[480px]:[&>:first-child]:max-w-none @max-[480px]:[&>:first-child]:basis-full"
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
  /** A Stepper, for a flow of several steps; it sits between the header and the step's sections. */
  stepper?: ReactNode
  /** One action at the far left of the action bar, such as Cancel in a multi-step flow. */
  leading?: ReactNode
}

/**
 * The frame of a form page: one `<form>` holding the header and the FormSections (children), which scroll, and the ActionBar under them.
 *
 * Rules:
 * - Children are FormSections; the frame stacks them 24px apart in a column up to 768px wide.
 * - `actions` holds Cancel (`type="button"`) and one submit button; validation runs in JS, so the form sets `noValidate`.
 * - The frame fills its parent's height: the sections scroll above the ActionBar, which stays outside the scrolling area, so it never moves while the page scrolls or bounces. Make it the only child of a parent with a height, such as AppShell's main; put banners inside it, above the sections.
 * - A flow of several steps passes its Stepper in `stepper`, never among the children, so it always sits between the header and the step.
 * - In a flow, `leading` holds Cancel on every step (far left), and `actions` holds Back from step 2 and Next or the final Create (right). Cancel with nothing typed leaves the flow; with anything typed it asks "Discard …?" in an AlertDialog first, and so does in-app navigation (a router blocker such as react-router `useBlocker`). Closing the tab with anything typed gets the browser's own prompt (`beforeunload`).
 * - After the final step, go to the record the flow created, with a success toast, and move focus to its heading. The current step lives in state, not the URL, while the values live in memory.
 */
export function FormLayout({ header, actions, status, stepper, leading, className, children, ...props }: FormLayoutProps) {
  return (
    <form data-slot="form-layout" noValidate className={cn('flex h-full min-h-0 flex-col', className)} {...props}>
      <div data-slot="form-layout-body" className="min-h-0 flex-1 scroll-py-4 overflow-y-auto overscroll-contain">
        <Page>
          {header}
          {stepper ? <div data-slot="form-layout-stepper" className="max-w-3xl">{stepper}</div> : null}
          <div className="grid max-w-3xl gap-6">{children}</div>
        </Page>
      </div>
      <ActionBar status={status} leading={leading}>{actions}</ActionBar>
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
 * - Children are Tabs, with one Card, one Table or PageColumns per tab body; a record with one part skips the Tabs.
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

export interface PageColumnsProps extends ComponentProps<'div'> {
  /** The side column: a summary Card, a task list or other short facts. */
  aside: ReactNode
}

/**
 * A main column (children) and a side column, 3/5 and 2/5 from 768px wide, by the nearest `@container`.
 *
 * Rules:
 * - Use it for a detail tab with a summary, or the Card widgets of a dashboard: the main content in children, short facts in `aside`.
 * - A Table needs 560px, more than the main column has below about 1060px: put a Table in the full row, never in a column.
 * - Below 768px the columns stack with the main column first.
 * - Each column stacks its Cards 16px apart.
 */
export function PageColumns({ aside, className, children, ...props }: PageColumnsProps) {
  return (
    <div data-slot="page-columns" className={cn('grid items-start gap-6 @3xl:grid-cols-5', className)} {...props}>
      <div data-slot="page-columns-main" className="grid min-w-0 gap-4 @3xl:col-span-3">{children}</div>
      <div data-slot="page-columns-side" className="grid min-w-0 gap-4 @3xl:col-span-2">{aside}</div>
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

export interface DashboardLayoutProps extends Omit<ComponentProps<'div'>, 'title'> {
  /** A PageHeader with the day or period the page covers. */
  header: ReactNode
  /** One Card holding a stacked DescriptionList of the key figures. */
  stats?: ReactNode
}

/**
 * The frame of a dashboard: header, the key figures, then the widgets (children).
 *
 * Rules:
 * - `stats` is one Card with `<DescriptionList layout="stacked">` of 2 to 6 figures; each figure may carry a `change` with its `tone` and one `action` link to its list.
 * - Children are the widgets, each a Card with a title: a Table widget takes the full row; Card widgets without a Table sit side by side in PageColumns.
 * - A widget that fails shows its message and a Retry button inside its own Card; the rest of the page stays. Only when everything fails does a StatePage replace the frame.
 * - A widget with nothing to show holds an EmptyState with one way forward, never a blank Card.
 * - A figure's shape over time is a Sparkline in its DescriptionItem `chart`; a trend widget is a LineChart, a comparison a BarChart, each in its own Card.
 */
export function DashboardLayout({ header, stats, className, children, ...props }: DashboardLayoutProps) {
  return (
    <Page data-slot="dashboard-layout" className={className} {...props}>
      {header}
      {stats ? <div data-slot="dashboard-layout-stats" className="empty:hidden">{stats}</div> : null}
      {children}
    </Page>
  )
}

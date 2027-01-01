import type { ComponentType } from 'react'
import AuthPage from './auth-page'
import DashboardPage from './dashboard-page'
import DetailPage from './detail-page'
import FlowPage from './flow-page'
import FormPage from './form-page'
import ListPage from './list-page'
import SettingsPage from './settings-page'
import SplitPage from './split-page'
import StateScreen from './state-page'

export interface Layout {
  slug: 'dashboard' | 'list' | 'detail' | 'split' | 'form' | 'flow' | 'settings' | 'state' | 'auth'
  title: string
  summary: string
  rules: string[]
  Screen: ComponentType
  files: { name: string; source: string }[]
}

const sources = import.meta.glob<string>('./*-page.tsx', { query: '?raw', import: 'default', eager: true })

function fileOf(name: string) {
  return [{ name, source: sources[`./${name}`]! }]
}

export const layouts: Layout[] = [
  {
    slug: 'dashboard',
    title: 'Dashboard',
    summary: 'Use when people start their day: key figures, what needs attention, and a way into each list.',
    rules: [
      'Build the page on DashboardLayout: a PageHeader with the day or period, the key figures in `stats`, then the widgets.',
      'Show 2 to 6 figures as stacked DescriptionItems in one Card; give a figure a `change` with a `tone` only when it is good or bad news, and one `action` link to its list.',
      'Each widget is a Card with a title. A Table widget takes the full row; smaller Cards sit side by side in PageColumns.',
      'A widget that fails shows its message and Retry inside its Card; a widget with nothing to show holds an EmptyState.',
      'Say a trend in the `change` text. Its shape over time goes in the figure\'s `chart` slot as a Sparkline, or in a Card of its own as a LineChart or BarChart.',
    ],
    Screen: DashboardPage,
    files: fileOf('dashboard-page.tsx'),
  },
  {
    slug: 'list',
    title: 'List page',
    summary: 'Use when people scan, search and act on many records of one kind.',
    rules: [
      'Put one primary action in the PageHeader and move the rest to secondaryActions.',
      'Build the page on ListLayout: header, toolbar (search first, then filters), the table as children, then summary and pagination.',
      'Open a record through one Link per row, on the cell that names it; the rest of the row does nothing when clicked.',
      'Show a count below the table, and Pagination only when there is more than one page.',
      'When no row matches, keep the table and put a TableEmpty in its body, with an EmptyState that offers "Clear filters" and moves focus to the search.',
      'Keep status in a Badge, never in plain coloured text.',
    ],
    Screen: ListPage,
    files: fileOf('list-page.tsx'),
  },
  {
    slug: 'detail',
    title: 'Detail page',
    summary: 'Use when people read and act on one record, such as a customer or an order.',
    rules: [
      'Build the page on DetailLayout: a PageHeader with a breadcrumb, a leading Avatar when the record is a person, PageHeaderMeta and one primary action, then the alerts, then Tabs as children.',
      'Put safety-critical information in the alerts slot, so it sits above the tabs and never inside one.',
      'Put each tab body in a Card or a Table; split a tab that has a summary into PageColumns, main first and the summary in `aside`.',
      'Keep the same record identifiers in the header meta that people see in lists.',
      'While loading, show Skeletons with a `role="status"` text for screen readers; for not found, forbidden or an error, render a StatePage instead.',
    ],
    Screen: DetailPage,
    files: fileOf('detail-page.tsx'),
  },
  {
    slug: 'split',
    title: 'Split view',
    summary: 'Use when people work through many records one after another and act on each, such as a review queue or an inbox.',
    rules: [
      'Build the page on SplitLayout: the queue in `list` as a SplitList of SplitListItems, its title, count and search in `listHeader`, the open record as children.',
      'Each row is a link that puts the record in the URL; mark the open one `current`.',
      'With nothing open, the record pane shows an EmptyState; never open the first row by itself.',
      'An action that takes the record out of the queue opens the next one, focuses its heading and shows a toast.',
      'The record pane reads and acts; editing opens a Dialog or the form page. Below 768px one pane shows, with "Back to …" above the record.',
    ],
    Screen: SplitPage,
    files: fileOf('split-page.tsx'),
  },
  {
    slug: 'form',
    title: 'Form page',
    summary: 'Use when people create or edit one record and save it in one step.',
    rules: [
      'Group fields into FormSections, each with a title and a short description.',
      'Wrap every input in Field with FieldLabel, FieldControl and FieldMessage.',
      'Validate on submit, show errors inline and focus the first invalid field.',
      'Build the page on FormLayout: it holds the form, the sections, which scroll, and the ActionBar under them with Cancel and one submit button.',
    ],
    Screen: FormPage,
    files: fileOf('form-page.tsx'),
  },
  {
    slug: 'flow',
    title: 'Multi-step flow',
    summary: 'Use when people create one record in ordered steps: a later step depends on an earlier answer, a server check sits between steps, or the form passes about 12 fields.',
    rules: [
      'Build the page on FormLayout and pass the Stepper in `stepper`; each step is one or two FormSections.',
      'Next validates the step, shows errors inline and focuses the first invalid field; after Next or Back, focus moves to the new step heading.',
      'Cancel on every step (left), Back from step 2, Next or the final Create (right); Cancel with anything typed asks "Discard …?" first.',
      'Values stay when people go back or choose a done step; a server error on the last step shows an Alert above the fields and keeps them.',
      'After Create, open the record the flow made, with a success toast. Keep the step in state, not the URL.',
    ],
    Screen: FlowPage,
    files: fileOf('flow-page.tsx'),
  },
  {
    slug: 'settings',
    title: 'Settings page',
    summary: 'Use when people tune preferences that take effect as soon as they change.',
    rules: [
      'Build the page on SettingsLayout with FormSections as children; it has no form and no Save button.',
      'Apply each change on toggle and confirm with a toast; when a save fails, put the control back and show the reason in a toast.',
      'Up to four groups stay on one page; from five, use Tabs with FormSections in each tab and keep the tab in the URL.',
      'Build each row with SettingRow: a title, a one-line description and one control wrapped in FieldControl.',
      'Keep destructive or irreversible actions off the settings page.',
    ],
    Screen: SettingsPage,
    files: fileOf('settings-page.tsx'),
  },
  {
    slug: 'state',
    title: 'State page',
    summary: 'Use when a page cannot show its content: not found, forbidden, an error, or nothing yet.',
    rules: [
      'Use StatePage for a whole page that failed or is unavailable, and EmptyState for a region with no data.',
      'Say what happened, whether data is safe, and offer one way forward.',
      'Show a reference code for server errors so support can find the request.',
      'Render the state inside the page area so the app navigation stays around it.',
    ],
    Screen: StateScreen,
    files: fileOf('state-page.tsx'),
  },
  {
    slug: 'auth',
    title: 'Auth page',
    summary: 'Use when people sign in, register or verify before they reach the app.',
    rules: [
      'Build the page on AuthLayout: a brand panel with the product name, a headline and one sentence on the left, the form column on the right.',
      'Start the form column with an AuthHeader: the page title and one sentence of context.',
      'Use InputGroupPasswordToggle on every password field.',
      'Offer one primary button; secondary actions such as "Forgot password?" use `variant="link"`.',
      'Show a wrong-credentials error in an Alert, and field errors inline.',
    ],
    Screen: AuthPage,
    files: fileOf('auth-page.tsx'),
  },
]

export function findLayout(slug: string | undefined) {
  return layouts.find((layout) => layout.slug === slug)
}

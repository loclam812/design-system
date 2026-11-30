import type { ComponentType } from 'react'
import AuthPage from './auth-page'
import DetailPage from './detail-page'
import FormPage from './form-page'
import ListPage from './list-page'
import SettingsPage from './settings-page'
import StateScreen from './state-page'

export interface Layout {
  slug: 'list' | 'detail' | 'form' | 'settings' | 'state' | 'auth'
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
    slug: 'list',
    title: 'List page',
    summary: 'Use when people scan, search and act on many records of one kind.',
    rules: [
      'Put one primary action in the PageHeader and move the rest to secondaryActions.',
      'Build the page on ListLayout: header, toolbar (search first, then filters), the table as children, then summary and pagination.',
      'Show a count below the table, and Pagination only when there is more than one page.',
      'When no row matches, keep the table and put a TableEmpty in its body, with an EmptyState that offers "Clear filters".',
      'Keep status in a Badge, never in plain coloured text.',
    ],
    Screen: ListPage,
    files: fileOf('list-page.tsx'),
  },
  {
    slug: 'detail',
    title: 'Detail page',
    summary: 'Use when people read and act on one record, such as a patient or an order.',
    rules: [
      'Open with a PageHeader that has a breadcrumb, a leading Avatar, PageHeaderMeta and one primary action.',
      'Show safety-critical information in an Alert above the tabs, never inside one.',
      'Split the rest into Tabs, and put each tab body in a Card.',
      'Keep the same record identifiers in the header meta that people see in lists.',
    ],
    Screen: DetailPage,
    files: fileOf('detail-page.tsx'),
  },
  {
    slug: 'form',
    title: 'Form page',
    summary: 'Use when people create or edit one record and save it in one step.',
    rules: [
      'Group fields into FormSections, each with a title and a short description.',
      'Wrap every input in Field with FieldLabel, FieldControl and FieldMessage.',
      'Validate on submit, show errors inline and focus the first invalid field.',
      'Build the page on FormLayout: it holds the form, the sections and a sticky ActionBar with Cancel and one submit button.',
    ],
    Screen: FormPage,
    files: fileOf('form-page.tsx'),
  },
  {
    slug: 'settings',
    title: 'Settings page',
    summary: 'Use when people tune preferences that take effect as soon as they change.',
    rules: [
      'Apply each change on toggle and confirm with a toast; never add a Save button.',
      'Group related rows into FormSections with a title and description.',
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
      'Offer one primary button and keep secondary links as ghost buttons.',
      'Show a wrong-credentials error in an Alert, and field errors inline.',
    ],
    Screen: AuthPage,
    files: fileOf('auth-page.tsx'),
  },
]

export function findLayout(slug: string | undefined) {
  return layouts.find((layout) => layout.slug === slug)
}

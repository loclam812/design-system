import type { ComponentType } from 'react'
import { AppointmentsExample } from './appointments/appointments-example'
import { NewPatientExample } from './new-patient/new-patient-example'
import { TodayExample } from './today/today-example'
import { BookingFormExample } from './booking-form/booking-form-example'
import { LabResultsExample } from './lab-results/lab-results-example'
import { OrdersGermanExample } from './orders-german/orders-german-example'
import { PatientRecordExample } from './patient-record/patient-record-example'
import { SettingsExample } from './settings/settings-example'
import { SignInExample } from './sign-in/sign-in-example'
import { TeamExample } from './team/team-example'

export interface Example {
  slug: string
  title: string
  summary: string
  Screen: ComponentType<{ state?: string }>
  /** Demo-only controls, shown above the preview and never inside the screen. */
  states?: { value: string; label: string }[]
  /** Demo-only hint shown above the preview, such as a test password. */
  note?: string
  /** Two or three things to do in the preview that show what the screen handles. */
  tryThis: string[]
  files: { name: string; source: string }[]
}

const sources = import.meta.glob<string>(['./*/*.ts', './*/*.tsx', '!./*/*.test.*'], { query: '?raw', import: 'default', eager: true })

function filesOf(...folders: string[]) {
  return Object.entries(sources)
    .filter(([path]) => folders.some((folder) => path.startsWith(`./${folder}/`)))
    .map(([path, source]) => ({ name: path.slice(2), source }))
    .sort((a, b) => Number(a.name.startsWith('_shared/')) - Number(b.name.startsWith('_shared/')) || a.name.localeCompare(b.name))
}

export const examples: Example[] = [
  {
    slug: 'today',
    title: 'Today',
    summary: 'A dashboard: key figures with their change, today\'s schedule and lab results, a failed widget with Retry.',
    Screen: TodayExample,
    states: [
      { value: 'ready', label: 'Data' },
      { value: 'partial', label: 'Lab service down' },
      { value: 'loading', label: 'Loading' },
      { value: 'error', label: 'Error' },
    ],
    tryThis: [
      'Switch the state to Lab service down: only the lab card fails, and its Retry stays inside that card.',
      'Switch to Loading, then Error: skeletons first, and a full-page message only when everything fails.',
    ],
    files: filesOf('today', '_shared'),
  },
  {
    slug: 'sign-in',
    title: 'Sign in, register, verify',
    summary: 'A three-step account flow with inline validation, a one-time code and a calm success state.',
    Screen: SignInExample,
    note: 'Demo password: demo1234 (anything else shows the error). Demo code: 246810.',
    tryThis: [
      'Press Sign in with the form empty: both errors show and focus lands on Email.',
      'Create an account, then paste the six-digit code into the first box.',
      'Type a wrong code: the error is tied to the boxes and focus goes back to the first one.',
    ],
    files: filesOf('sign-in'),
  },
  {
    slug: 'appointments',
    title: 'Appointments',
    summary: "Today's schedule: search, filters, status badges, row actions, pagination, and loading, empty and error states.",
    Screen: AppointmentsExample,
    states: [
      { value: 'ready', label: 'Data' },
      { value: 'loading', label: 'Loading' },
      { value: 'error', label: 'Error' },
    ],
    tryThis: [
      'Search for a name nobody has: the empty state offers Clear filters.',
      "Open a row's ⋯ menu: it lists only the actions that apply to that appointment.",
      'Cancel an appointment: the dialog stays open with a loading button until the request ends.',
    ],
    files: filesOf('appointments', '_shared'),
  },
  {
    slug: 'patient-record',
    title: 'Patient record',
    summary: 'An object page with allergy alert, tabs for overview, visits and documents, vitals and medication.',
    Screen: PatientRecordExample,
    tryThis: [
      'Switch to Visits and Documents: the allergy alert stays above the tabs, never behind one.',
      'Shrink the preview to Phone: the summary column moves under the main one.',
    ],
    files: filesOf('patient-record', '_shared'),
  },
  {
    slug: 'lab-results',
    title: 'Lab results',
    summary: 'A review queue beside the open result: flags, a filter, and Mark reviewed that moves on to the next one.',
    Screen: LabResultsExample,
    tryThis: [
      'Choose a result, then Mark reviewed: the next one opens, its heading takes focus and a toast confirms.',
      'Shrink the preview to Phone: one pane shows at a time, with Back to results above the open result.',
      'Review every result: the queue ends on its empty state.',
    ],
    files: filesOf('lab-results', '_shared'),
  },
  {
    slug: 'booking-form',
    title: 'Booking form',
    summary: 'A sectioned form with patient search, date and time slots, validation on submit and an action bar that stays put.',
    Screen: BookingFormExample,
    tryThis: [
      'Press Book appointment with nothing filled in: every error shows and focus lands on the first.',
      'Open Time before you choose a doctor: the field says why it is not ready yet.',
      'Scroll the form: the action bar stays put under the scrolling sections.',
    ],
    files: filesOf('booking-form', '_shared'),
  },
  {
    slug: 'new-patient',
    title: 'New patient',
    summary: 'A three-step flow: a Stepper, validation on Next, Back that keeps values, and a server error on the last step.',
    Screen: NewPatientExample,
    note: 'Use insurance number TK 1048822 to see the server error.',
    tryThis: [
      'Press Next on an empty step: errors show inline and focus lands on the first one.',
      'Go back a step: everything you typed is still there.',
    ],
    files: filesOf('new-patient', '_shared'),
  },
  {
    slug: 'settings',
    title: 'Settings',
    summary: 'Settings that save as you toggle, grouped in FormSections on one page.',
    Screen: SettingsExample,
    tryThis: [
      'Toggle a setting: it saves at once and confirms with a toast, with no Save button.',
      "Shrink the preview to Phone: each setting's control moves under its label.",
    ],
    files: filesOf('settings', '_shared'),
  },
  {
    slug: 'team',
    title: 'Team',
    summary: 'A list page of staff accounts, with an invite sheet and a remove confirmation.',
    Screen: TeamExample,
    tryThis: [
      'Invite an address that is already on the team: the sheet says so and keeps your input.',
      'Remove a member: the confirmation waits for the request before it closes.',
    ],
    files: filesOf('team', '_shared'),
  },
  {
    slug: 'orders-german',
    title: 'Orders in German',
    summary: 'A list page in German: LanguageProvider sets the words of every component, the dates, the numbers and the calendar.',
    Screen: OrdersGermanExample,
    tryThis: [
      'Open Bestelldatum, then Auftrag anlegen: the calendar, the format of the date and the thousands point are German too.',
      'Switch the preview to phone: the long German words still fit, and the filters fold into one button.',
    ],
    files: filesOf('orders-german'),
  },
]

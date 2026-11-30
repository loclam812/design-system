import type { ComponentType } from 'react'
import { AppointmentsExample } from './appointments/appointments-example'
import { NewPatientExample } from './new-patient/new-patient-example'
import { TodayExample } from './today/today-example'
import { BookingFormExample } from './booking-form/booking-form-example'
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
    files: filesOf('today', '_shared'),
  },
  {
    slug: 'sign-in',
    title: 'Sign in, register, verify',
    summary: 'A three-step account flow with inline validation, a one-time code and a calm success state.',
    Screen: SignInExample,
    note: 'Demo password: demo1234 (anything else shows the error). Demo code: 246810.',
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
    files: filesOf('appointments', '_shared'),
  },
  {
    slug: 'patient-record',
    title: 'Patient record',
    summary: 'An object page with allergy alert, tabs for overview, visits and documents, vitals and medication.',
    Screen: PatientRecordExample,
    files: filesOf('patient-record', '_shared'),
  },
  {
    slug: 'booking-form',
    title: 'Booking form',
    summary: 'A sectioned form with patient search, date and time slots, validation on submit and a sticky action bar.',
    Screen: BookingFormExample,
    files: filesOf('booking-form', '_shared'),
  },
  {
    slug: 'new-patient',
    title: 'New patient',
    summary: 'A three-step flow: a Stepper, validation on Next, Back that keeps values, and a server error on the last step.',
    Screen: NewPatientExample,
    note: 'Use insurance number TK 1048822 to see the server error.',
    files: filesOf('new-patient', '_shared'),
  },
  {
    slug: 'settings',
    title: 'Settings',
    summary: 'Settings that save as you toggle, grouped in FormSections on one page.',
    Screen: SettingsExample,
    files: filesOf('settings', '_shared'),
  },
  {
    slug: 'team',
    title: 'Team',
    summary: 'A list page of staff accounts, with an invite sheet and a remove confirmation.',
    Screen: TeamExample,
    files: filesOf('team', '_shared'),
  },
]

import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { routes } from '../routes'
import { BookingFormExample } from './booking-form/booking-form-example'
import { PatientRecordExample } from './patient-record/patient-record-example'
import { SettingsExample } from './settings/settings-example'
import { TeamExample } from './team/team-example'
import { AppointmentsExample } from './appointments/appointments-example'
import { violations } from '../test/source-guards'
import { examples } from './index'
import { SignInExample } from './sign-in/sign-in-example'
import { OrdersGermanExample } from './orders-german/orders-german-example'
import { NewPatientExample } from './new-patient/new-patient-example'
import { TodayExample } from './today/today-example'
import { LabResultsExample } from './lab-results/lab-results-example'
import { toast } from 'baseplate-ui'

afterEach(() => vi.restoreAllMocks())

describe('sign in', () => {
  it('shows two errors and focuses Email when submitted empty', async () => {
    const user = userEvent.setup()
    render(<SignInExample />)
    await user.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(screen.getByText('Enter your email address.')).toBeInTheDocument()
    expect(screen.getByText('Enter your password.')).toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toHaveFocus()
  })

  it('shows the banner for a wrong password', async () => {
    const user = userEvent.setup()
    render(<SignInExample />)
    await user.type(screen.getByLabelText('Email'), 'anna@praxis-mitte.de')
    await user.type(screen.getByLabelText('Password'), 'wrong-password')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(await screen.findByText("That email and password don't match.")).toBeInTheDocument()
  })

  it('signs in with the demo password', async () => {
    const user = userEvent.setup()
    render(<SignInExample />)
    await user.type(screen.getByLabelText('Email'), 'anna@praxis-mitte.de')
    await user.type(screen.getByLabelText('Password'), 'demo1234')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(await screen.findByRole('heading', { name: 'Welcome back, Anna' })).toBeInTheDocument()
  })
})

describe('appointments', () => {
  it('shows the empty state with Clear filters when no name matches, and recovers with focus on the search', async () => {
    const user = userEvent.setup()
    render(<AppointmentsExample />)
    await user.type(screen.getByRole('searchbox', { name: 'Search patients' }), 'Zzyzx')
    expect(await screen.findByText('No appointments match "Zzyzx"')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Clear filters' }))
    expect(screen.getByRole('region', { name: 'Appointments' })).toBeInTheDocument()
    expect(screen.getByRole('searchbox', { name: 'Search patients' })).toHaveFocus()
  })

  it('has a doctor filter long enough to be searched in the narrow-screen sheet', async () => {
    const user = userEvent.setup()
    render(<AppointmentsExample />)
    await user.click(screen.getByRole('button', { name: 'Doctor' }))
    expect(screen.getAllByRole('option').length).toBeGreaterThanOrEqual(8)
  })

  it('takes a doctor picked in the narrow-screen sheet back to All with its ✕', async () => {
    const user = userEvent.setup()
    render(<AppointmentsExample />)
    await user.click(screen.getByRole('button', { name: /^Filters/ }))
    const sheet = screen.getByRole('dialog')
    await user.click(within(sheet).getByRole('combobox', { name: 'Doctor' }))
    await user.click(screen.getByRole('option', { name: 'Dr. Okafor' }))
    expect(within(sheet).getByRole('combobox', { name: 'Doctor' })).toHaveTextContent('Dr. Okafor')
    await user.click(within(sheet).getByRole('button', { name: 'Clear Doctor' }))
    expect(within(sheet).getByRole('combobox', { name: 'Doctor' })).toHaveTextContent('All')
  })
})

async function reachVerify(user: ReturnType<typeof userEvent.setup>) {
  render(<SignInExample />)
  await user.click(screen.getByRole('button', { name: 'Create an account' }))
  await user.type(screen.getByLabelText('Full name'), 'Anna Weber')
  await user.type(screen.getByLabelText('Work email'), 'anna@praxis-mitte.de')
  await user.type(screen.getByLabelText('Password'), 'demo1234')
  await user.click(screen.getByRole('checkbox'))
  await user.click(screen.getByRole('button', { name: 'Continue' }))
  await screen.findByRole('heading', { name: 'Check your inbox' })
}

describe('register and verify', () => {
  it('focuses the first invalid field on the first submit', async () => {
    const user = userEvent.setup()
    render(<SignInExample />)
    await user.click(screen.getByRole('button', { name: 'Create an account' }))
    await user.click(screen.getByRole('button', { name: 'Continue' }))
    expect(screen.getByLabelText('Full name')).toHaveFocus()
  })

  it('moves focus to the heading of each step', async () => {
    const user = userEvent.setup()
    await reachVerify(user)
    expect(screen.getByRole('heading', { name: 'Check your inbox' })).toHaveFocus()
    await user.click(screen.getByRole('button', { name: 'Use a different email' }))
    expect(screen.getByRole('heading', { name: 'Create your account' })).toHaveFocus()
  })

  it('confirms the email with a pasted code', async () => {
    const user = userEvent.setup()
    await reachVerify(user)
    await user.click(screen.getByLabelText('Digit 1'))
    await user.paste('246810')
    await user.click(screen.getByRole('button', { name: 'Confirm email' }))
    expect(await screen.findByRole('heading', { name: "You're all set" })).toBeInTheDocument()
  })

  it('links the error to the code and focuses Digit 1 after a wrong code', async () => {
    const user = userEvent.setup()
    await reachVerify(user)
    await user.click(screen.getByLabelText('Digit 1'))
    await user.paste('111111')
    await user.click(screen.getByRole('button', { name: 'Confirm email' }))
    expect(await screen.findByText("That code doesn't match. Check the email and try again.")).toBeInTheDocument()
    expect(screen.getByLabelText('Digit 1')).toHaveFocus()
    const group = screen.getByRole('group', { name: 'Confirmation code' })
    expect(group).toHaveAttribute('aria-describedby')
    expect(document.getElementById(group.getAttribute('aria-describedby')!)).toHaveTextContent("That code doesn't match")
  })

  it('clears digits with Backspace and Delete', async () => {
    const user = userEvent.setup()
    await reachVerify(user)
    await user.click(screen.getByLabelText('Digit 1'))
    await user.paste('246810')
    await user.click(screen.getByLabelText('Digit 3'))
    await user.keyboard('{Backspace}')
    expect(screen.getByLabelText('Digit 3')).toHaveValue('8')
    expect(screen.getByLabelText('Digit 2')).toHaveValue('4')
    await user.click(screen.getByLabelText('Digit 5'))
    await user.keyboard('{Delete}')
    expect(screen.getByLabelText('Digit 5')).toHaveValue('')
    await user.click(screen.getByLabelText('Digit 5'))
    await user.keyboard('{Backspace}')
    expect(screen.getByLabelText('Digit 4')).toHaveValue('')
    expect(screen.getByLabelText('Digit 4')).toHaveFocus()
    expect(screen.getByLabelText('Digit 3')).toHaveValue('8')
  })

  it('offers Forgot password on sign in', async () => {
    const user = userEvent.setup()
    render(<SignInExample />)
    await user.click(screen.getByRole('button', { name: 'Forgot password?' }))
  })
})

describe('booking form', () => {
  it('focuses the first invalid field on the first submit', async () => {
    const user = userEvent.setup()
    render(<BookingFormExample />)
    await user.click(screen.getByRole('button', { name: 'Book appointment' }))
    expect(screen.getByText('Choose a patient.')).toBeInTheDocument()
    expect(screen.getAllByRole('combobox')[0]).toHaveFocus()
  })

  it('picks the patient from a long list searched on a server, after the recent ones', async () => {
    const user = userEvent.setup()
    render(<BookingFormExample />)
    await user.click(screen.getByRole('combobox', { name: /Patient/ }))
    expect(screen.getByRole('group', { name: 'Recent' })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: /Ana Weber/ })).toBeInTheDocument()
    await user.type(screen.getByRole('combobox', { name: 'Search patients' }), 'Ines Albrecht')
    await user.click(await screen.findByRole('option', { name: /Ines Albrecht/ }, { timeout: 3000 }))
    expect(screen.getByRole('combobox', { name: /Patient/ })).toHaveTextContent('Ines Albrecht')
  })

  it('takes a typed day from today on, and says why it refuses any other', async () => {
    const user = userEvent.setup()
    render(<BookingFormExample />)
    const day = screen.getByRole('textbox', { name: /Date/ })
    await user.type(day, '32/13/2099')
    expect(screen.getByText('Unsaved changes')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Book appointment' }))
    expect(screen.getByText('Enter a date like 24/12/2026.')).toBeInTheDocument()
    await user.clear(day)
    await user.type(day, '01/01/2020')
    expect(screen.getByText('Choose today or a later day.')).toBeInTheDocument()
    await user.clear(day)
    await user.type(day, '15/06/2099')
    expect(day).not.toHaveAttribute('aria-invalid', 'true')
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    await user.click(screen.getByRole('button', { name: 'Discard' }))
    expect(day).toHaveValue('')
  })
})

describe('settings', () => {
  it('shows its groups on one page, as SettingsLayout asks below five groups, with no destructive action', () => {
    const { container } = render(<SettingsExample />)
    expect(container.querySelector('[data-slot=settings-layout]')).toBeInTheDocument()
    expect(screen.queryByRole('tablist')).not.toBeInTheDocument()
    for (const name of ['Notifications', 'Scheduling']) expect(screen.getByRole('group', { name })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Remove' })).not.toBeInTheDocument()
  })
})

describe('team', () => {
  it('is a list page: the invite action in the header and the members in the table', () => {
    const { container } = render(<TeamExample />)
    expect(container.querySelector('[data-slot=list-layout]')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Team' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Invite teammate' })).toBeInTheDocument()
    expect(within(screen.getByRole('region', { name: 'Team members' })).getAllByRole('row')).toHaveLength(6)
    expect(screen.getByText('5 people')).toBeInTheDocument()
  })

  it('invites someone into several teams with a MultiSelect', async () => {
    const user = userEvent.setup()
    render(<TeamExample />)
    await user.click(screen.getByRole('button', { name: 'Invite teammate' }))
    await user.click(screen.getByRole('combobox', { name: 'Teams' }))
    await user.click(screen.getByRole('option', { name: 'Front desk' }))
    await user.click(screen.getByRole('option', { name: 'Billing' }))
    await user.keyboard('{Escape}')
    const teams = screen.getByRole('combobox', { name: 'Teams' })
    expect(teams).toHaveTextContent('Front desk')
    expect(teams).toHaveTextContent('Billing')
  })

  it('picks teammates to notify from a selectable list of active members, and names them in the toast', async () => {
    const user = userEvent.setup()
    const success = vi.spyOn(toast, 'success')
    render(<TeamExample />)
    await user.click(screen.getByRole('button', { name: 'Invite teammate' }))
    const notify = screen.getByRole('listbox', { name: 'Tell teammates' })
    expect(notify).toHaveAttribute('aria-multiselectable', 'true')
    expect(within(notify).getAllByRole('option').map((option) => option.textContent)).toEqual([
      expect.stringContaining('Anna Hahn'),
      expect.stringContaining('Chidi Okafor'),
      expect.stringContaining('Ingrid Lindqvist'),
      expect.stringContaining('Marta Kowalski'),
    ])
    await user.click(within(notify).getByRole('option', { name: /Chidi Okafor/ }))
    await user.click(within(notify).getByRole('option', { name: /Marta Kowalski/ }))
    await user.type(screen.getByRole('textbox', { name: /Work email/ }), 'new.person@praxis-mitte.de')
    await user.click(screen.getByRole('button', { name: 'Send invitation' }))
    expect(success).toHaveBeenLastCalledWith('Invitation sent to new.person@praxis-mitte.de. Chidi Okafor and Marta Kowalski were told.')
    success.mockRestore()
    await user.click(screen.getByRole('button', { name: 'Invite teammate' }))
    expect(within(screen.getByRole('listbox', { name: 'Tell teammates' })).queryAllByRole('option', { selected: true })).toHaveLength(0)
  })

  it("removes a member from the row's ⋯ menu, never from a bare button", async () => {
    const user = userEvent.setup()
    render(<TeamExample />)
    expect(screen.queryByRole('button', { name: 'Remove' })).toBeNull()
    const [actions] = screen.getAllByRole('button', { name: /^Actions for / })
    await user.click(actions!)
    await user.click(screen.getByRole('menuitem', { name: 'Remove' }))
    expect(screen.getByRole('alertdialog', { name: /^Remove / })).toBeInTheDocument()
  })
})

describe('appointments error view', () => {
  it('has a single h1', async () => {
    render(<AppointmentsExample state="error" />)
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
  })
})

describe('appointments row actions', () => {
  it('lists only the actions that apply, and no menu when none do', async () => {
    const user = userEvent.setup()
    render(<AppointmentsExample />)
    expect(screen.queryByRole('button', { name: 'Actions for Ana Weber' })).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Actions for Paul Brandt' }))
    expect(screen.queryByRole('menuitem', { name: 'Check in' })).not.toBeInTheDocument()
    expect(screen.getByRole('menuitem', { name: 'Cancel appointment' })).toBeInTheDocument()
    for (const item of screen.getAllByRole('menuitem')) expect(item).not.toHaveAttribute('aria-disabled')
  })

  it('keeps the confirm dialog open with a loading button until the cancel request ends', async () => {
    const user = userEvent.setup()
    render(<AppointmentsExample />)
    await user.click(screen.getByRole('button', { name: 'Actions for Paul Brandt' }))
    await user.click(screen.getByRole('menuitem', { name: 'Cancel appointment' }))
    const dialog = await screen.findByRole('alertdialog')
    await user.click(within(dialog).getByRole('button', { name: /Cancel appointment/ }))
    expect(within(dialog).getByRole('button', { name: /Cancel appointment/ })).toHaveAttribute('aria-busy', 'true')
    expect(within(dialog).getByRole('button', { name: 'Keep appointment' })).toBeDisabled()
    await user.keyboard('{Escape}')
    expect(screen.getByRole('alertdialog')).toBeInTheDocument()
    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument(), { timeout: 3000 })
    expect(screen.queryByRole('button', { name: 'Actions for Paul Brandt' })).not.toBeInTheDocument()
  })

  it('keeps demo controls out of the screen', () => {
    render(<AppointmentsExample />)
    expect(screen.queryByText(/Simulate/)).not.toBeInTheDocument()
  })
})

describe('demo controls above the preview', () => {
  it('switches the appointments state from the preview toolbar', async () => {
    const user = userEvent.setup()
    render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: ['/examples/appointments'] })} />)
    await user.click(await screen.findByRole('radio', { name: 'Error' }))
    expect(await screen.findByText("We couldn't load today's appointments")).toBeInTheDocument()
  })

  it('shows the sign-in demo credentials outside the screen', async () => {
    render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: ['/examples/sign-in'] })} />)
    const note = await screen.findByText(/Demo password: demo1234/)
    expect(screen.getByTestId('viewport')).not.toContainElement(note)
  })
})

describe('example pages', () => {
  it('lists every example on the index', async () => {
    render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: ['/examples'] })} />)
    expect(await screen.findAllByRole('link', { name: /Open example/ })).toHaveLength(examples.length)
  })

  it.each(examples.map((e) => [e.slug, e] as const))('renders %s without console errors and lists its files', async (slug, example) => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const user = userEvent.setup()
    render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: [`/examples/${slug}`] })} />)
    expect((await screen.findAllByRole('heading', { level: 1 }))[0]).toHaveTextContent(example.title)
    expect(screen.getByTestId('viewport')).toBeInTheDocument()
    await user.click(screen.getByRole('tab', { name: 'View code' }))
    await waitFor(() => expect(screen.getAllByRole('tab').length).toBeGreaterThanOrEqual(example.files.length + 2))
    for (const file of example.files) expect(screen.getByRole('tab', { name: file.name })).toBeInTheDocument()
    expect(error).not.toHaveBeenCalled()
  })

  it('gives every example two or three things to try', () => {
    for (const example of examples) expect(example.tryThis.length, example.slug).toBeGreaterThanOrEqual(2)
  })

  it('shows what to try and links each library component the screen is built from', async () => {
    render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: ['/examples/today'] })} />)
    const tryThis = await screen.findByRole('region', { name: 'Try this' })
    expect(within(tryThis).getAllByRole('listitem')).toHaveLength(examples[0]!.tryThis.length)
    const builtFrom = screen.getByRole('region', { name: 'Built from' })
    expect(within(builtFrom).getByRole('link', { name: 'Table' })).toHaveAttribute('href', '/components/table')
    expect(within(builtFrom).getByRole('link', { name: 'AppShell' })).toHaveAttribute('href', '/components/app-shell')
  })

  it('shows Not found for an unknown example', async () => {
    render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: ['/examples/nope'] })} />)
    expect(await screen.findByRole('link', { name: 'Back to examples' })).toBeInTheDocument()
  })
})

describe('example sources', () => {
  const sources = import.meta.glob<string>('./*/*.{ts,tsx}', { query: '?raw', import: 'default', eager: true })

  it('covers every example folder, shared files included', () => {
    const folders = new Set(Object.keys(sources).map((path) => path.split('/')[1]))
    expect(folders).toEqual(new Set(['_shared', 'appointments', 'booking-form', 'lab-results', 'patient-record', 'new-patient', 'orders-german', 'settings', 'sign-in', 'team', 'today']))
  })

  it.each(Object.entries(sources))('%s is built only from library pieces', (_path, source) => {
    expect(violations(source, { allowRelativeImports: true })).toEqual([])
  })
})

describe('today', () => {
  it('loads with skeleton figures laid out by the same rules as the figures', () => {
    const { container } = render(<TodayExample state="loading" />)
    const figures = container.querySelector('[data-slot=description-list][data-layout=stacked]')
    expect(figures?.querySelectorAll('[data-slot=skeleton]')).toHaveLength(8)
  })

  it('opens on the key figures, each bad change in the danger tone, and a link into the queue', () => {
    const { container } = render(<TodayExample />)
    expect(container.querySelector('[data-slot=dashboard-layout]')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Today' })).toBeInTheDocument()
    expect(container.querySelectorAll('[data-slot=dashboard-layout-stats] [data-slot=description-item]')).toHaveLength(4)
    const noShows = screen.getByText('No-shows this week').closest('[data-slot=description-item]')!
    expect(noShows.querySelector('[data-slot=description-change]')).toHaveClass('text-danger-soft-fg')
    expect(screen.getByRole('link', { name: 'Open the queue' })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: "Today's schedule" })).toBeInTheDocument()
  })

  it('fills the app bar with search and help, and the search opens the command palette', async () => {
    const user = userEvent.setup()
    render(<TodayExample />)
    const appBar = screen.getByRole('banner')
    expect(within(appBar).getByRole('button', { name: 'Help' })).toBeInTheDocument()
    await user.click(within(appBar).getByRole('button', { name: 'Search the practice…' }))
    const palette = await screen.findByRole('dialog', { name: 'Command palette' })
    expect(within(palette).getByRole('option', { name: /Lab results/ })).toBeInTheDocument()
    expect(within(palette).getByRole('option', { name: /New appointment/ })).toBeInTheDocument()
  })

  it('keeps the page when one widget fails, and retries only that widget', async () => {
    const user = userEvent.setup()
    render(<TodayExample state="partial" />)
    expect(screen.getByText(/Could not load lab results/)).toBeInTheDocument()
    expect(screen.getByRole('region', { name: "Today's schedule" })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Retry' }))
    expect(screen.getByRole('button', { name: 'Retry' })).toHaveAttribute('aria-busy', 'true')
  })

  it('shows a StatePage with one h1 when everything fails', () => {
    render(<TodayExample state="error" />)
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.queryByRole('region', { name: "Today's schedule" })).not.toBeInTheDocument()
  })
})

async function fillPersonalDetails(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText(/Full name/), 'Clara Neumann')
  await user.type(screen.getByRole('textbox', { name: /Date of birth/ }), '15/01/1990')
}

async function reachReview(user: ReturnType<typeof userEvent.setup>, insuranceNumber: string) {
  render(<NewPatientExample />)
  await fillPersonalDetails(user)
  await user.click(screen.getByRole('button', { name: 'Next' }))
  await user.type(screen.getByLabelText(/Insurance number/), insuranceNumber)
  await user.click(screen.getByRole('button', { name: 'Next' }))
}

describe('new patient', () => {
  it('refuses a date of birth that is not a date or in the future, and clears the error once fixed', async () => {
    const user = userEvent.setup()
    render(<NewPatientExample />)
    const born = screen.getByRole('textbox', { name: /Date of birth/ })
    expect(born).toHaveAccessibleDescription(/e\.g\. 24\/12\/1984/)
    await user.type(born, '31/02/1984')
    await user.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByText('Enter a date like 24/12/1984.')).toBeInTheDocument()
    await user.clear(born)
    expect(screen.getByText('Enter the date of birth.')).toBeInTheDocument()
    await user.type(born, '24/12/1084')
    expect(screen.getByText('Choose a date from 01/01/1900.')).toBeInTheDocument()
    await user.clear(born)
    await user.type(born, '01/01/2099')
    expect(screen.getByText('Choose today or an earlier day.')).toBeInTheDocument()
    await user.clear(born)
    await user.type(born, '24/12/1984')
    expect(born).not.toHaveAttribute('aria-invalid', 'true')
  })

  it('leaves the step announcement to the Stepper', () => {
    render(<NewPatientExample />)
    expect(screen.queryByText('Step 1 of 3')).toBeNull()
  })

  it('announces a server error, holds navigation while saving, and drops the error once the number changes', async () => {
    const user = userEvent.setup()
    await reachReview(user, 'TK 1048822')
    expect(screen.getByText('15 Jan 1990')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Create patient' }))
    expect(screen.getByRole('button', { name: 'Back' })).toBeDisabled()
    expect(screen.queryByRole('button', { name: 'Insurance, done' })).toBeNull()
    expect(await screen.findByRole('alert')).toHaveTextContent('This insurance number belongs to Ana Weber.')
    await user.click(screen.getByRole('button', { name: 'Back' }))
    await user.clear(screen.getByLabelText(/Insurance number/))
    await user.type(screen.getByLabelText(/Insurance number/), 'TK 1234567')
    await user.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('puts the Stepper in the frame slot and offers Cancel on every step', async () => {
    const user = userEvent.setup()
    const { container } = render(<NewPatientExample />)
    expect(container.querySelector('[data-slot=form-layout-stepper] [data-slot=stepper]')).toBeInTheDocument()
    await fillPersonalDetails(user)
    await user.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Back' })).toBeInTheDocument()
  })

  it('asks before discarding what was typed, and keeps it on Keep editing', async () => {
    const user = userEvent.setup()
    render(<NewPatientExample />)
    await user.type(screen.getByLabelText(/Full name/), 'Clara Neumann')
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    const dialog = screen.getByRole('alertdialog', { name: 'Discard new patient?' })
    await user.click(within(dialog).getByRole('button', { name: 'Keep editing' }))
    expect(screen.getByLabelText(/Full name/)).toHaveValue('Clara Neumann')
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    await user.click(screen.getByRole('button', { name: 'Discard' }))
    expect(screen.getByLabelText(/Full name/)).toHaveValue('')
  })

  it('lands on the first step heading after Discard from a later step', async () => {
    const user = userEvent.setup()
    render(<NewPatientExample onLeave={() => {}} />)
    await fillPersonalDetails(user)
    await user.click(screen.getByRole('button', { name: 'Next' }))
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    await user.click(screen.getByRole('button', { name: 'Discard' }))
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Personal details', level: 2 })).toHaveFocus())
  })

  it('leaves at once on Cancel when nothing was typed', async () => {
    const user = userEvent.setup()
    const onLeave = vi.fn()
    render(<NewPatientExample onLeave={onLeave} />)
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(screen.queryByRole('alertdialog')).toBeNull()
    expect(onLeave).toHaveBeenCalledOnce()
  })

  it('asks the browser to confirm closing the tab only while something is typed', async () => {
    const user = userEvent.setup()
    render(<NewPatientExample />)
    const closeTab = () => {
      const event = new Event('beforeunload', { cancelable: true })
      window.dispatchEvent(event)
      return event.defaultPrevented
    }
    expect(closeTab()).toBe(false)
    await user.type(screen.getByLabelText(/Full name/), 'C')
    expect(closeTab()).toBe(true)
  })

  it('ends on a done screen with the next actions', async () => {
    const user = userEvent.setup()
    await reachReview(user, 'TK 1234567')
    await user.click(screen.getByRole('button', { name: 'Create patient' }))
    const done = await screen.findByRole('heading', { name: 'Clara Neumann was added' })
    await waitFor(() => expect(done).toHaveFocus())
    expect(screen.getByRole('button', { name: 'Open record' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Add another' }))
    expect(screen.getByLabelText(/Full name/)).toHaveValue('')
  })

  it('stays on a step with errors and focuses the first invalid field', async () => {
    const user = userEvent.setup()
    render(<NewPatientExample />)
    await user.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByRole('listitem', { current: 'step' })).toHaveTextContent('Personal details')
    expect(screen.getByLabelText(/Full name/)).toHaveFocus()
  })

  it('moves on with focus on the next heading, and keeps values when going back', async () => {
    const user = userEvent.setup()
    render(<NewPatientExample />)
    await fillPersonalDetails(user)
    await user.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByRole('heading', { name: 'Insurance' })).toHaveFocus()
    await user.click(screen.getByRole('button', { name: 'Back' }))
    expect(screen.getByLabelText(/Full name/)).toHaveValue('Clara Neumann')
    await user.click(screen.getByRole('button', { name: 'Next' }))
    await user.click(screen.getByRole('button', { name: 'Personal details, done' }))
    expect(screen.getByRole('heading', { name: 'Personal details' })).toHaveFocus()
  })

  it('shows a server error on the last step in an Alert and keeps every value', async () => {
    const user = userEvent.setup()
    render(<NewPatientExample />)
    await fillPersonalDetails(user)
    await user.click(screen.getByRole('button', { name: 'Next' }))
    await user.type(screen.getByLabelText(/Insurance number/), 'TK 1048822')
    await user.click(screen.getByRole('button', { name: 'Next' }))
    await user.click(screen.getByRole('button', { name: 'Create patient' }))
    expect(await screen.findByText('This insurance number belongs to Ana Weber.')).toBeInTheDocument()
    expect(screen.getByRole('listitem', { current: 'step' })).toHaveTextContent('Review')
    await user.click(screen.getByRole('button', { name: 'Insurance, done' }))
    expect(screen.getByLabelText(/Insurance number/)).toHaveValue('TK 1048822')
  })
})

describe('orders in German', () => {
  const english = /\b(?:the|and|open|close|clear|search|loading|results?|previous|next|page|select|choose|pick|show|remove|cancel|selected|waiting|unread|actions?)\b/i
  const words = () =>
    [...document.body.querySelectorAll('*')].flatMap((element) => [
      ...['aria-label', 'placeholder', 'title'].map((name) => element.getAttribute(name) ?? ''),
      ...[...element.childNodes].filter((node) => node.nodeType === Node.TEXT_NODE).map((node) => node.textContent ?? ''),
    ])

  it('shows and reads out no English word, in the page, a filter, the form and its calendar', async () => {
    const user = userEvent.setup()
    render(<OrdersGermanExample />)
    expect(words().filter((word) => english.test(word))).toEqual([])
    await user.click(screen.getByRole('button', { name: 'Kategorie' }))
    await user.type(screen.getByRole('combobox', { name: 'Kategorie suchen' }), 'zzz')
    expect(screen.getByText('Keine Ergebnisse für „zzz“')).toBeInTheDocument()
    expect(words().filter((word) => english.test(word))).toEqual([])
    await user.keyboard('{Escape}')
    await user.click(screen.getByRole('button', { name: 'Auftrag anlegen' }))
    await user.click(screen.getByRole('button', { name: /^Kalender öffnen/ }))
    expect(screen.getByRole('button', { name: /^Heute, / })).toBeInTheDocument()
    expect(words().filter((word) => english.test(word))).toEqual([])
  })
})

describe('lab results', () => {
  beforeEach(() => history.replaceState(null, '', '/'))

  it('opens on the queue with nothing chosen', () => {
    render(<LabResultsExample />)
    expect(screen.getByRole('heading', { level: 1, name: 'Lab results' })).toBeInTheDocument()
    expect(screen.getByText('Choose a result to review it')).toBeInTheDocument()
    expect(document.querySelector('[aria-current=page][data-slot=split-list-item]')).toBeNull()
  })

  it('opens a result beside the queue, puts it in the URL and moves focus to its heading', async () => {
    const user = userEvent.setup()
    render(<LabResultsExample />)
    await user.click(screen.getByRole('link', { name: /Ana Weber/ }))
    expect(location.hash).toBe('#r1')
    expect(screen.getByRole('heading', { level: 2, name: 'Fasting glucose' })).toHaveFocus()
    expect(screen.getByRole('link', { name: /Ana Weber/ })).toHaveAttribute('aria-current', 'page')
  })

  it('goes Back to the queue with the row still marked and focused', async () => {
    const user = userEvent.setup()
    render(<LabResultsExample />)
    await user.click(screen.getByRole('link', { name: /Ana Weber/ }))
    await user.click(screen.getByRole('link', { name: 'Back to results' }))
    const row = screen.getByRole('link', { name: /Ana Weber/ })
    expect(row).toHaveAttribute('aria-current', 'page')
    expect(row).toHaveFocus()
  })

  it('reviews within the filter, and offers Clear filter when nothing matches, which moves focus to the search', async () => {
    const user = userEvent.setup()
    render(<LabResultsExample />)
    await user.type(screen.getByRole('searchbox', { name: 'Filter by patient' }), 'ana{Enter}')
    await user.click(screen.getByRole('link', { name: /Ana Weber/ }))
    await user.click(screen.getByRole('button', { name: 'Mark reviewed' }))
    expect(screen.queryByRole('heading', { level: 2, name: 'Blood count' })).toBeNull()
    expect(screen.getByText('No result matches the filter')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Clear filter' }))
    expect(screen.getByRole('link', { name: /Jonas Keller/ })).toBeInTheDocument()
    expect(screen.getByRole('searchbox', { name: 'Filter by patient' })).toHaveFocus()
  })

  it('says so when the open result is outside the filter', async () => {
    const user = userEvent.setup()
    render(<LabResultsExample />)
    await user.click(screen.getByRole('link', { name: /Jonas Keller/ }))
    await user.type(screen.getByRole('searchbox', { name: 'Filter by patient' }), 'ana{Enter}')
    expect(screen.getByText('Not in the current filter.')).toBeInTheDocument()
  })

  it('moves to the next result after Mark reviewed, with a toast and focus on its heading', async () => {
    const user = userEvent.setup()
    const success = vi.spyOn(toast, 'success')
    render(<LabResultsExample />)
    await user.click(screen.getByRole('link', { name: /Ana Weber/ }))
    await user.click(screen.getByRole('button', { name: 'Mark reviewed' }))
    expect(screen.queryByRole('link', { name: /Ana Weber/ })).toBeNull()
    expect(screen.getByRole('link', { name: /Jonas Keller/ })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('heading', { level: 2, name: 'Blood count' })).toHaveFocus()
    expect(success).toHaveBeenCalledWith('Fasting glucose for Ana Weber marked reviewed')
  })

  it('ends on an empty queue once every result is reviewed', async () => {
    const user = userEvent.setup()
    render(<LabResultsExample />)
    await user.click(screen.getAllByRole('link').find((link) => link.getAttribute('data-slot') === 'split-list-item')!)
    for (let i = 0; i < 8; i++) await user.click(screen.getByRole('button', { name: 'Mark reviewed' }))
    expect(screen.getByText('All results reviewed')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Results' })).toHaveFocus()
  })
})


describe('focus returns to the control that opened an overlay', () => {
  async function dismiss(user: ReturnType<typeof userEvent.setup>, button: string) {
    await user.click(screen.getByRole('button', { name: button }))
    // Radix returns focus from a timeout.
    await new Promise((resolve) => setTimeout(resolve))
  }

  it('booking form: Discard confirm', async () => {
    const user = userEvent.setup()
    render(<BookingFormExample />)
    await user.type(screen.getByRole('textbox', { name: /Reason for visit/ }), 'Check-up')
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    await dismiss(user, 'Keep editing')
    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus()
  })

  it('new patient: Cancel confirm', async () => {
    const user = userEvent.setup()
    render(<NewPatientExample />)
    await user.type(screen.getByLabelText(/Full name/), 'Clara Neumann')
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    await dismiss(user, 'Keep editing')
    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus()
  })

  it('team: invite sheet', async () => {
    const user = userEvent.setup()
    render(<TeamExample />)
    await user.click(screen.getByRole('button', { name: 'Invite teammate' }))
    await dismiss(user, 'Close')
    expect(screen.getByRole('button', { name: 'Invite teammate' })).toHaveFocus()
  })

  it('team: Remove confirm returns to the row menu button', async () => {
    const user = userEvent.setup()
    render(<TeamExample />)
    const actions = screen.getAllByRole('button', { name: /^Actions for / })[1]!
    await user.click(actions)
    expect(screen.getByRole('menu', { name: actions.getAttribute('aria-label')! })).toBeInTheDocument()
    await user.click(screen.getByRole('menuitem', { name: 'Remove' }))
    await dismiss(user, 'Keep')
    expect(actions).toHaveFocus()
  })

  it('appointments: Cancel confirm returns to the row menu button', async () => {
    const user = userEvent.setup()
    render(<AppointmentsExample />)
    const actions = screen.getByRole('button', { name: 'Actions for Paul Brandt' })
    await user.click(actions)
    expect(screen.getByRole('menu', { name: 'Actions for Paul Brandt' })).toBeInTheDocument()
    await user.click(screen.getByRole('menuitem', { name: 'Cancel appointment' }))
    await dismiss(user, 'Keep appointment')
    expect(actions).toHaveFocus()
  })
})

describe('patient record', () => {
  it('opens a document beside its details in a sheet and returns focus to its name', async () => {
    const user = userEvent.setup()
    render(<PatientRecordExample />)
    await user.click(screen.getByRole('tab', { name: 'Documents' }))
    const name = screen.getByRole('button', { name: 'Referral cardiology.pdf' })
    await user.click(name)
    const sheet = screen.getByRole('dialog', { name: 'Referral cardiology.pdf' })
    expect(within(sheet).getByRole('img', { name: 'Preview of Referral cardiology.pdf' })).toBeInTheDocument()
    expect(within(sheet).getByText('Sep 02, 2026')).toBeInTheDocument()
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    await waitFor(() => expect(name).toHaveFocus())
  })
})

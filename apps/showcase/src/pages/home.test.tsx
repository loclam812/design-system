import { render, screen, waitFor, within } from '@testing-library/react'
import { toast } from 'design-system'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import lint from '../generated/freehand-lint.json'
import { drifts } from '../home/freehand-card'
import { stepperStory } from '../home/stepper-story'
import { layouts } from '../layouts'
import { routes } from '../routes'

vi.mock('../catalog/catalog', async (importOriginal) => {
  const original = await importOriginal<typeof import('../catalog/catalog')>()
  return { ...original, catalog: original.catalog.slice(0, 2) }
})
vi.mock('../examples', async (importOriginal) => {
  const original = await importOriginal<typeof import('../examples')>()
  return { ...original, examples: original.examples.slice(0, 1) }
})

async function renderHome() {
  render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: ['/'] })} />)
  await screen.findAllByRole('heading', { level: 1 })
}

describe('HomePage', () => {
  it('states the thesis as the only h1', async () => {
    await renderHome()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Code is cheap. Consistency is not.')
  })

  it('opens on the drift lens: every drift is tagged and the real lint output is shown', async () => {
    await renderHome()
    const freehand = screen.getByRole('region', { name: /Freehand card/ })
    expect(freehand.querySelectorAll('[data-drift]')).toHaveLength(Object.keys(drifts).length)
    expect(screen.getByText(`${Object.keys(drifts).length} drifts in one card`)).toBeInTheDocument()
    const output = screen.getByRole('list', { name: 'Lint output for the freehand card' })
    for (const { rule } of lint.byRule) expect(output).toHaveTextContent(lint.findings.find((finding) => finding.rule === rule)!.message)
    expect(screen.getByText(`${lint.total} errors`)).toBeInTheDocument()
  })

  it('leaves the freehand time field out of the tab order, unlike the TimePicker', async () => {
    await renderHome()
    await userEvent.setup().click(screen.getByRole('radio', { name: 'Keyboard' }))
    const freehand = screen.getByRole('region', { name: /Freehand card/ })
    const system = screen.getByRole('region', { name: 'Design-system card' })
    expect(within(freehand).queryByRole('combobox')).toBeNull()
    expect(within(freehand).getByText('10:30')).not.toHaveAttribute('tabindex')
    expect(within(system).getByRole('combobox', { name: 'Time' })).toBeInTheDocument()
  })

  it('offers the site theme controls on the token lens', async () => {
    await renderHome()
    await userEvent.setup().click(screen.getByRole('radio', { name: 'Change a token' }))
    const panel = screen.getByRole('region', { name: 'Change a token lens' })
    expect(within(panel).getByRole('radiogroup', { name: 'Tenant' })).toBeInTheDocument()
    expect(within(panel).getByRole('radiogroup', { name: 'Mode' })).toBeInTheDocument()
  })

  it('traces a focused library part to its component and folder, and a freehand part to a class list', async () => {
    const user = userEvent.setup()
    await renderHome()
    await user.click(screen.getByRole('radio', { name: 'Inspect' }))
    const system = screen.getByRole('region', { name: 'Design-system card' })
    within(system).getByRole('button', { name: 'Confirm booking' }).focus()
    expect(await screen.findByText('packages/design-system/src/components/button/')).toBeInTheDocument()
    const freehand = screen.getByRole('region', { name: /Freehand card/ })
    await user.hover(within(freehand).getByText('Book a check-up'))
    expect(await screen.findByText('<div class="mt-2 text-[19px] font-bold">')).toBeInTheDocument()
    expect(screen.getByText(/No component, no source, no rule/)).toBeInTheDocument()
  })

  it('follows one decision from the design graph to its test', async () => {
    await renderHome()
    const story = screen.getByRole('region', { name: 'Decided before it was coded' })
    for (const quote of [stepperStory.question, stepperStory.decision, stepperStory.test]) expect(story).toHaveTextContent(quote)
    expect(within(story).getByRole('link', { name: /Stepper/ })).toHaveAttribute('href', '/components/stepper')
    expect(within(story).getByText('onStepSelect', { selector: 'code' })).toBeInTheDocument()
    expect(story).not.toHaveTextContent('`')
  })

  it('never skips a heading level', async () => {
    await renderHome()
    const levels = screen.getAllByRole('heading').map((heading) => Number(heading.getAttribute('aria-level') ?? heading.tagName.slice(1)))
    for (let i = 1; i < levels.length; i++) expect(levels[i]! - levels[i - 1]!).toBeLessThanOrEqual(1)
  })

  it('announces a trace on focus, not on every hover', async () => {
    const user = userEvent.setup()
    await renderHome()
    await user.click(screen.getByRole('radio', { name: 'Inspect' }))
    const system = screen.getByRole('region', { name: 'Design-system card' })
    const live = screen.getByRole('region', { name: 'Inspect lens' }).querySelector('[aria-live]')!
    await user.hover(within(system).getByRole('button', { name: 'Confirm booking' }))
    expect(live).toHaveTextContent('')
    within(system).getByRole('button', { name: 'Confirm booking' }).focus()
    expect(await within(live as HTMLElement).findByText(/components\/button/)).toBeInTheDocument()
  })

  it('derives every fact from data', async () => {
    await renderHome()
    const facts = screen.getByRole('list', { name: 'Library facts' })
    expect(facts).toHaveTextContent(/2\s+components/)
    expect(facts).toHaveTextContent(new RegExp(`${layouts.length}\\s+page layouts`))
    expect(facts).toHaveTextContent(new RegExp(`${lint.rules.length}\\s+lint rules`))
  })

  it('shows a toast when the library card books', async () => {
    const success = vi.spyOn(toast, 'success')
    await renderHome()
    const system = screen.getByRole('region', { name: 'Design-system card' })
    const button = within(system).getByRole('button', { name: 'Confirm booking' })
    await userEvent.setup().click(button)
    await waitFor(() => expect(success).toHaveBeenCalledWith('Appointment booked', expect.anything()))
    success.mockRestore()
  })

  it('renders the example preview inert and hidden from assistive tech', async () => {
    await renderHome()
    const section = screen.getByRole('region', { name: /Screens built from it/ })
    const link = within(section).getByRole('link', { name: /Open example/ })
    expect(link.querySelector('[inert][aria-hidden="true"]')).not.toBeNull()
  })
})

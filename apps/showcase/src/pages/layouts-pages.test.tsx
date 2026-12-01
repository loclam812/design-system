import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { findLayout, layouts } from '../layouts'
import { toast } from 'design-system'
import { routes } from '../routes'

async function renderAt(path: string) {
  render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />)
  await screen.findAllByRole('heading', { level: 1 })
}

describe('layouts section', () => {
  it('links to every layout from the index', async () => {
    await renderAt('/layouts')
    expect(layouts).toHaveLength(9)
    for (const layout of layouts) {
      expect(screen.getByRole('link', { name: new RegExp(layout.title) })).toHaveAttribute('href', `/layouts/${layout.slug}`)
    }
  })

  it('shows the heading, rules and viewport switch of a layout', async () => {
    await renderAt('/layouts/list')
    expect(screen.getByRole('heading', { level: 1, name: 'List page' })).toBeInTheDocument()
    for (const rule of findLayout('list')!.rules) expect(screen.getByText(rule)).toBeInTheDocument()
    expect(screen.getByRole('radiogroup', { name: 'Viewport width' })).toBeInTheDocument()
  })

  it.each(layouts.map((l) => [l.slug, l] as const))('renders %s without console errors and lists its files', async (slug, layout) => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const user = userEvent.setup()
    render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: [`/layouts/${slug}`] })} />)
    expect((await screen.findAllByRole('heading', { level: 1 }))[0]).toHaveTextContent(layout.title)
    expect(screen.getByTestId('viewport')).toBeInTheDocument()
    await user.click(screen.getByRole('tab', { name: 'View code' }))
    for (const file of layout.files) await waitFor(() => expect(screen.getByRole('tab', { name: file.name })).toBeInTheDocument())
    expect(error).not.toHaveBeenCalled()
  })

  it('shows code in a rule as code, without backticks', async () => {
    await renderAt('/layouts/dashboard')
    const rules = screen.getByRole('region', { name: 'Rules' })
    expect(within(rules).getByText('stats', { selector: 'code' })).toBeInTheDocument()
    expect(rules).not.toHaveTextContent('`')
  })

  it('links the components the layout is built from and copies its agent recipe', async () => {
    const user = userEvent.setup()
    await renderAt('/layouts/dashboard')
    const builtFrom = screen.getByRole('region', { name: 'Built from' })
    expect(within(builtFrom).getByRole('link', { name: 'DescriptionList' })).toHaveAttribute('href', '/components/description-list')
    const recipe = screen.getByRole('region', { name: 'Agent recipe' })
    expect(recipe).toHaveTextContent('agents/dashboard-page.md')
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue()
    await user.click(within(recipe).getByRole('button', { name: 'Copy recipe' }))
    expect(writeText.mock.calls[0]?.[0]).toContain('DashboardLayout')
  })

  it('says so when the recipe cannot be copied', async () => {
    const user = userEvent.setup()
    await renderAt('/layouts/dashboard')
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('denied'))
    const error = vi.spyOn(toast, 'error')
    await user.click(screen.getByRole('button', { name: 'Copy recipe' }))
    await waitFor(() => expect(error).toHaveBeenCalledWith('Could not copy the recipe', expect.anything()))
    error.mockRestore()
  })

  it('draws the preview in the screen text colour', async () => {
    await renderAt('/layouts/dashboard')
    expect(screen.getByTestId('viewport')).toHaveClass('text-fg')
  })

  it.each(['/layouts', '/examples'])('titles each card on %s one level under the page heading', async (path) => {
    await renderAt(path)
    const cards = screen.getAllByRole('link', { name: /Open (layout|example)/ })
    for (const card of cards) expect(within(card).getByRole('heading', { level: 2 })).toBeInTheDocument()
  })

  it('links each layout to its neighbours', async () => {
    await renderAt('/layouts/detail')
    const nav = screen.getByRole('navigation', { name: 'Layout navigation' })
    expect(within(nav).getByRole('link', { name: 'List page' })).toHaveAttribute('href', '/layouts/list')
    expect(within(nav).getByRole('link', { name: 'Split view' })).toHaveAttribute('href', '/layouts/split')
  })

  it('shows no previous link on the first layout and no next link on the last', async () => {
    await renderAt('/layouts/dashboard')
    expect(within(screen.getByRole('navigation', { name: 'Layout navigation' })).getAllByRole('link')).toHaveLength(1)
  })

  it('links each example to its neighbours', async () => {
    await renderAt('/examples/appointments')
    const nav = screen.getByRole('navigation', { name: 'Example navigation' })
    expect(within(nav).getByRole('link', { name: 'Sign in, register, verify' })).toHaveAttribute('href', '/examples/sign-in')
    expect(within(nav).getByRole('link', { name: 'Patient record' })).toHaveAttribute('href', '/examples/patient-record')
  })

  it('offers a way back for an unknown layout', async () => {
    await renderAt('/layouts/nope')
    expect(screen.getByRole('link', { name: 'Back to layouts' })).toHaveAttribute('href', '/layouts')
  })

  it('lists Layouts in the navigation', async () => {
    await renderAt('/layouts')
    const link = within(screen.getByRole('navigation', { name: 'Main' })).getByRole('link', { name: 'Layouts' })
    expect(link).toHaveAttribute('href', '/layouts')
  })
})

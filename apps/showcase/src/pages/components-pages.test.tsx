import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import { catalog } from '../catalog/catalog'
import { routes } from '../routes'

async function renderAt(path: string) {
  const result = render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />)
  await screen.findAllByRole('heading', { level: 1 })
  return result
}

describe('components gallery', () => {
  it('groups cards under headings with counts', async () => {
    await renderAt('/components')
    const form = catalog.filter((entry) => entry.group === 'Form').length
    expect(screen.getByRole('heading', { level: 2, name: new RegExp(`^Form\\s*${form}$`) })).toBeInTheDocument()
    const hrefs = screen.getAllByRole('link').map((link) => link.getAttribute('href'))
    expect(hrefs).toContain('/components/button')
  })

  it('centres each thumbnail stage safely so tall content is never cut at the top', async () => {
    const { container } = await renderAt('/components')
    const stages = container.querySelectorAll('[inert]')
    expect(stages.length).toBe(catalog.length)
    for (const stage of stages) expect(stage).toHaveClass('h-48', 'items-center-safe', 'justify-center-safe')
  })

  it('filters by name and shows an empty state', async () => {
    const user = userEvent.setup()
    await renderAt('/components')
    await user.type(screen.getByRole('searchbox', { name: 'Filter components' }), 'switch')
    expect(screen.getByRole('link', { name: /^Switch/ })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /^Button / })).not.toBeInTheDocument()
    await user.clear(screen.getByRole('searchbox', { name: 'Filter components' }))
    await user.type(screen.getByRole('searchbox', { name: 'Filter components' }), 'zzzz')
    expect(screen.getByText('No components match')).toBeInTheDocument()
  })
})

describe('component page', () => {
  it('shows demos, usage rules and neighbours', async () => {
    await renderAt('/components/button')
    expect(screen.getByRole('heading', { name: 'Usage rules' })).toBeInTheDocument()
    cleanup()
    await renderAt('/components/button-group')
    expect(screen.getByRole('heading', { level: 1, name: 'ButtonGroup' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /^Button$/ })).toHaveAttribute('href', '/components/button')
    expect(screen.getByRole('link', { name: /^Field/ })).toHaveAttribute('href', '/components/field')
  })

  it('shows code in a usage rule as code, without backticks', async () => {
    await renderAt('/components/date-picker')
    const rules = screen.getByRole('region', { name: 'Usage rules' })
    expect(rules.querySelector('code')).not.toBeNull()
    expect(rules).not.toHaveTextContent('`')
  })

  it('toggles a demo to its code', async () => {
    const user = userEvent.setup()
    await renderAt('/components/switch')
    const demo = screen.getByRole('region', { name: 'States' })
    await user.click(within(demo).getByRole('radio', { name: 'Code' }))
    await waitFor(() => expect(demo).toHaveTextContent("from 'design-system'"))
  })

  it('drives the live preview from the controls', async () => {
    const user = userEvent.setup()
    await renderAt('/components/button')
    const playground = screen.getByRole('region', { name: 'Playground' })
    await user.click(within(playground).getByRole('switch', { name: 'Disabled' }))
    expect(within(playground).getByRole('button', { name: 'Save' })).toBeDisabled()
  })

  it.each(catalog.map((entry) => [entry.slug, entry.name]))('renders %s', async (slug, name) => {
    await renderAt(`/components/${slug}`)
    expect(screen.getByRole('heading', { level: 1, name })).toBeInTheDocument()
  })
})

describe('gallery regressions', () => {
  it('renders no anchors inside thumbnails', async () => {
    const { container } = await renderAt('/components')
    expect(container.querySelectorAll('a a')).toHaveLength(0)
  })

  it('shows exactly one toast per click', async () => {
    const user = userEvent.setup()
    await renderAt('/components/toast')
    await user.click(await screen.findByRole('button', { name: 'Success' }))
    expect(await screen.findAllByText('Appointment saved')).toHaveLength(1)
  })
})

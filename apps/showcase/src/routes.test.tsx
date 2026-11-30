import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { resetSiteTheme } from './theme'
import { afterEach, describe, expect, it } from 'vitest'
import { routes } from './routes'

async function renderAt(path: string) {
  const result = render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />)
  await screen.findAllByRole('heading', { level: 1 })
  return result
}

afterEach(() => {
  localStorage.clear()
  delete document.documentElement.dataset.tenant
  delete document.documentElement.dataset.mode
  resetSiteTheme()
})

describe('routes', () => {
  it.each([
    ['/', 'Design System'],
    ['/components/button', 'Button · Design System'],
    ['/get-started', 'Get started · Design System'],
    ['/nope', 'Not found · Design System'],
  ])('gives %s its own tab title', async (path, title) => {
    await renderAt(path)
    await screen.findAllByRole('heading', { level: 1 })
    expect(document.title).toBe(title)
  })

  it('shows Not found with a link back for an unknown component slug', async () => {
    await renderAt('/components/does-not-exist')
    expect(screen.getByRole('heading', { name: 'Not found' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to components' })).toHaveAttribute('href', '/components')
  })

  it('shows Not found for an unknown example slug', async () => {
    await renderAt('/examples/does-not-exist')
    expect(screen.getByRole('link', { name: 'Back to examples' })).toHaveAttribute('href', '/examples')
  })

  it('shows Not found for an unknown path', async () => {
    await renderAt('/nope')
    expect(screen.getByRole('heading', { name: 'Not found' })).toBeInTheDocument()
  })

  it.each([
    ['/', 'Interfaces that answer with a soft glow'],
    ['/components', 'Components'],
    ['/examples', 'Examples'],
    ['/foundations', 'Foundations'],
    ['/get-started', 'Get started'],
  ])('renders %s', async (path, heading) => {
    await renderAt(path)
    expect(screen.getByRole('heading', { level: 1, name: heading })).toBeInTheDocument()
  })

  it('keeps tenant and mode across navigation', async () => {
    const user = userEvent.setup()
    await renderAt('/')
    await user.click(within(screen.getAllByRole('banner')[0]!).getByRole('radio', { name: 'Warm' }))
    await user.click(within(screen.getAllByRole('banner')[0]!).getByRole('radio', { name: 'Dark' }))
    await user.click(screen.getAllByRole('link', { name: 'Components' })[0]!)
    expect(await screen.findByRole('heading', { level: 1, name: 'Components' })).toBeInTheDocument()
    expect(document.documentElement.dataset.tenant).toBe('warm')
    expect(document.documentElement.dataset.mode).toBe('dark')
    expect(within(screen.getAllByRole('banner')[0]!).getByRole('radio', { name: 'Warm' })).toBeChecked()
  })

  it('applies the tenant to <html>, so a Sheet opened in the routed tree follows it', async () => {
    const user = userEvent.setup()
    await renderAt('/')
    await user.click(within(screen.getAllByRole('banner')[0]!).getByRole('radio', { name: 'Clinic' }))
    await user.click(screen.getByRole('button', { name: 'Open menu' }))
    expect(screen.getByRole('dialog').closest('[data-tenant="clinic"]')).toBe(document.documentElement)
  })
})

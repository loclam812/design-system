import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { routes } from './routes'

vi.mock('./pages/get-started', () => {
  throw new Error('chunk failed')
})

describe('a page that fails to load', () => {
  it('shows a readable error inside the site layout instead of the router developer screen', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: ['/get-started'] })} />)
    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('This page could not load')
    expect(screen.getByRole('button', { name: 'Reload' })).toBeInTheDocument()
    expect(screen.getByRole('banner')).toBeInTheDocument()
    expect(screen.queryByText(/Unexpected Application Error/)).not.toBeInTheDocument()
  })
})

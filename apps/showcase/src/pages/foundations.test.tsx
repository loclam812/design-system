import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { routes } from '../routes'

describe('FoundationsPage colour swatches', () => {
  it('copies the resolved colour value and announces it', async () => {
    const user = userEvent.setup()
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue()
    render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: ['/foundations'] })} />)
    await screen.findAllByRole('heading', { level: 1 })
    const swatch = await screen.findByRole('button', { name: /^Copy primary:/ })
    await user.click(swatch)
    expect(writeText).toHaveBeenCalledTimes(1)
    expect(await screen.findByRole('status')).toHaveTextContent('primary copied')
  })
})

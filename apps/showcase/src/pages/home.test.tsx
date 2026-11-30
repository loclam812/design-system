import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { contrastRows } from '../contrast'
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
  it('derives every stat from data', async () => {
    await renderHome()
    const facts = screen.getByRole('list', { name: 'Library facts' })
    const passing = contrastRows.filter((row) => row.pass).length
    expect(facts).toHaveTextContent(/2\s+components/)
    expect(facts).toHaveTextContent(/1\s+full-screen examples/)
    expect(facts).toHaveTextContent(new RegExp(`${passing}/${contrastRows.length}\\s+contrast checks pass`))
    expect(screen.getByRole('link', { name: 'All 2 components' })).toHaveAttribute('href', '/components')
    expect(screen.getByRole('link', { name: 'All 1 examples' })).toHaveAttribute('href', '/examples')
  })

  it('shows a toast when the booking is confirmed', async () => {
    await renderHome()
    const button = screen.getByRole('button', { name: 'Confirm booking' })
    await userEvent.setup().click(button)
    expect(button).toHaveAttribute('aria-busy', 'true')
    expect(await screen.findByText('Appointment booked')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Booked' })).toBeInTheDocument()
  })

  it('offers tenant and mode controls inside the preview card for narrow screens', async () => {
    await renderHome()
    const card = screen.getByRole('heading', { name: 'Book a check-up' }).closest('[data-slot=card]') as HTMLElement
    expect(within(card).getByRole('radiogroup', { name: 'Tenant' })).toBeInTheDocument()
    expect(within(card).getByRole('radiogroup', { name: 'Mode' })).toBeInTheDocument()
  })

  it('renders the example preview inert and hidden from assistive tech', async () => {
    await renderHome()
    const section = screen.getByRole('region', { name: /Whole screens/ })
    const link = within(section).getByRole('link', { name: /Open example/ })
    expect(link.querySelector('[inert][aria-hidden="true"]')).not.toBeNull()
  })

  it('runs the hero demo while the card is in view and stops for good once the visitor touches it', async () => {
    await import('./home')
    vi.useFakeTimers()
    vi.stubGlobal('IntersectionObserver', class {
      constructor(private callback: IntersectionObserverCallback) {}
      observe() { this.callback([{ isIntersecting: true } as IntersectionObserverEntry], this as unknown as IntersectionObserver) }
      disconnect() {}
    })
    try {
      render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: ['/'] })} />)
      await act(() => vi.dynamicImportSettled())
      const dateTrigger = screen.getByRole('combobox', { name: 'Date' })
      const timeTrigger = screen.getByRole('combobox', { name: 'Time' })
      act(() => vi.advanceTimersByTime(2100))
      expect(dateTrigger).toHaveAttribute('data-demo-glow')
      act(() => vi.advanceTimersByTime(1500))
      expect(dateTrigger).not.toHaveAttribute('data-demo-glow')
      expect(timeTrigger).toHaveAttribute('data-demo-glow')
      fireEvent.pointerDown(dateTrigger)
      act(() => vi.advanceTimersByTime(20000))
      expect(document.querySelector('[data-demo-glow]')).toBeNull()
    } finally {
      vi.unstubAllGlobals()
      vi.useRealTimers()
    }
  })
})

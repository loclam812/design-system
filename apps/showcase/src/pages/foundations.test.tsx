import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { act } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { routes } from '../routes'

describe('FoundationsPage colour swatches', () => {
  it('copies the resolved colour value and announces it', async () => {
    const user = userEvent.setup()
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue()
    render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: ['/foundations'] })} />)
    await screen.findAllByRole('heading', { level: 1 })
    // jsdom's name computation skips <code>; Chrome names the swatch "Copy primary <value>" (checked in the browser).
    const swatch = (await screen.findAllByText('primary', { selector: 'button code' }))[0]!.closest('button')!
    await user.click(swatch)
    expect(writeText).toHaveBeenCalledTimes(1)
    expect(await screen.findByRole('status')).toHaveTextContent('primary copied')
  })
})

describe('FoundationsPage swatches in Auto mode', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('refreshes the shown value when the operating system switches between light and dark', async () => {
    let dark = false
    const listeners = new Set<() => void>()
    vi.stubGlobal('matchMedia', () => ({
      get matches() { return dark },
      addEventListener: (_: string, listener: () => void) => listeners.add(listener),
      removeEventListener: (_: string, listener: () => void) => listeners.delete(listener),
    }))
    const real = window.getComputedStyle.bind(window)
    vi.spyOn(window, 'getComputedStyle').mockImplementation((element, pseudo) => {
      const style = real(element, pseudo)
      return new Proxy(style, {
        get(target, key) {
          if (key === 'backgroundColor') return dark ? 'rgb(0, 0, 0)' : 'rgb(255, 255, 255)'
          const value = Reflect.get(target, key)
          return typeof value === 'function' ? value.bind(target) : value
        },
      })
    })
    render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: ['/foundations'] })} />)
    await screen.findAllByRole('heading', { level: 1 })
    const swatch = (await screen.findAllByText('primary', { selector: 'button code' }))[0]!.closest('button')!
    expect(swatch).toHaveTextContent('Copy primaryrgb(255, 255, 255)')
    dark = true
    act(() => listeners.forEach((listener) => listener()))
    await vi.waitFor(() => expect(swatch).toHaveTextContent('Copy primaryrgb(0, 0, 0)'))
  })
})

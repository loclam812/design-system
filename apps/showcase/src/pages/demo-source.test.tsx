import { render, screen, waitFor } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { routes } from '../routes'

let settle: { resolve: (code: string) => void; reject: (error: Error) => void }

vi.mock('../catalog/catalog', () => ({
  catalog: [
    {
      slug: 'demo',
      name: 'Demo',
      group: 'Form',
      summary: 'A demo.',
      exports: [],
      Thumbnail: () => null,
      demos: [
        {
          title: 'Basic',
          codeOnly: true,
          Component: () => null,
          loadSource: () => new Promise<string>((resolve, reject) => { settle = { resolve, reject } }),
        },
      ],
    },
  ],
}))

async function renderDemoPage() {
  render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: ['/components/demo'] })} />)
  await screen.findByRole('heading', { level: 1, name: 'Demo' })
}

describe('a demo source block', () => {
  it('keeps Copy disabled while the source loads and enables it once loaded', async () => {
    await renderDemoPage()
    expect(screen.getByRole('button', { name: 'Copy code' })).toBeDisabled()
    settle.resolve('const a = 1')
    await waitFor(() => expect(screen.getByRole('button', { name: 'Copy code' })).toBeEnabled())
  })

  it('says the source could not load, and offers no Copy, when loading fails', async () => {
    await renderDemoPage()
    settle.reject(new Error('offline'))
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load the source')
    expect(screen.queryByRole('button', { name: 'Copy code' })).not.toBeInTheDocument()
  })
})

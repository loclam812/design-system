import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { violations } from '../test/source-guards'
import { findLayout, layouts } from './index'

describe('layouts', () => {
  it('lists nine layouts in order', () => {
    expect(layouts.map((l) => l.slug)).toEqual(['dashboard', 'list', 'detail', 'split', 'form', 'flow', 'settings', 'state', 'auth'])
    for (const layout of layouts) {
      expect(layout.files).toHaveLength(1)
      expect(layout.rules.length).toBeGreaterThanOrEqual(3)
    }
  })

  it.each(layouts)('$slug renders one h1', ({ Screen }) => {
    render(<Screen />)
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
  })

  it.each(layouts)('$slug source is built only from library pieces', ({ files }) => {
    expect(violations(files[0]!.source)).toEqual([])
  })

  it('flow returns focus to Cancel after Keep editing', async () => {
    const user = userEvent.setup()
    const { Screen } = findLayout('flow')!
    render(<Screen />)
    await user.type(screen.getByRole('textbox', { name: /Company name/ }), 'Acme')
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    await user.click(screen.getByRole('button', { name: 'Keep editing' }))
    // Radix returns focus from a timeout.
    await new Promise((resolve) => setTimeout(resolve))
    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus()
  })

  it('findLayout returns undefined for an unknown slug', () => {
    expect(findLayout('nope')).toBeUndefined()
    expect(findLayout(undefined)).toBeUndefined()
    expect(findLayout('list')?.slug).toBe('list')
  })
})

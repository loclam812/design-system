import { cleanup, render, waitFor } from '@testing-library/react'
import axe from 'axe-core'
import { TooltipProvider } from 'design-system'
import { Suspense } from 'react'
import { catalog } from './catalog/catalog'

const demos = catalog.flatMap((entry) => entry.demos.filter((demo) => !demo.codeOnly).map((demo) => ({ name: `${entry.slug}: ${demo.title}`, demo })))

// jsdom has no layout, so contrast is checked by the theme's contrast tests and the browser sweeps; a demo is a fragment, not a page with landmarks.
const options: axe.RunOptions = { rules: { 'color-contrast': { enabled: false }, region: { enabled: false } } }

describe('accessibility (axe)', () => {
  afterEach(cleanup)

  it.each(demos)('$name has no axe violations', async ({ demo }) => {
    const { Component } = demo
    const { container } = render(
      <TooltipProvider>
        <Suspense fallback={null}>
          <Component />
        </Suspense>
      </TooltipProvider>,
    )
    await waitFor(() => expect(container.childElementCount).toBeGreaterThan(0))
    const { violations } = await axe.run(container, options)
    expect(violations.map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.target.join(' ')).join(', ')}`)).toEqual([])
  })
})

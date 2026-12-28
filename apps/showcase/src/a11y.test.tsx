import { cleanup, render, waitFor } from '@testing-library/react'
import axe from 'axe-core'
import { TooltipProvider } from 'baseplate-ui'
import { Suspense } from 'react'
import { MemoryRouter } from 'react-router'
import { catalog } from './catalog/catalog'

const demos = catalog.flatMap((entry) => entry.demos.filter((demo) => !demo.codeOnly).map((demo) => ({ name: `${entry.slug}: ${demo.title}`, demo })))

// jsdom has no layout, so contrast is checked by the theme's contrast tests and the browser sweeps; a demo is a fragment, not a page with landmarks.
const options: axe.RunOptions = { rules: { 'color-contrast': { enabled: false }, region: { enabled: false } } }

describe('accessibility (axe)', () => {
  afterEach(cleanup)

  it.each(demos)('$name has no axe violations', async ({ demo }) => {
    const { Component } = demo
    const { container } = render(
      <MemoryRouter>
        <TooltipProvider>
          <Suspense fallback={null}>
            <Component />
          </Suspense>
        </TooltipProvider>
      </MemoryRouter>,
    )
    await waitFor(() => expect(container.childElementCount).toBeGreaterThan(0))
    // jsdom applies no container query, so a shell shows its sidebar and its bottom bar at once; a browser shows one of them (appearance.spec.ts).
    // So for such a shell the names are checked without the sidebar, as a phone has it.
    const bar = Boolean(container.querySelector('[data-slot=bottom-nav]'))
    const all = await axe.run(container, { rules: { ...options.rules, 'landmark-unique': { enabled: !bar } } })
    const phone = bar ? await axe.run({ include: [container], exclude: ['[data-slot=app-shell-sidebar]'] }, { runOnly: ['landmark-unique'] }) : { violations: [] }
    const violations = [...all.violations, ...phone.violations]
    expect(violations.map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.target.join(' ')).join(', ')}`)).toEqual([])
  })
})

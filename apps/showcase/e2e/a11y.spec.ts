import { expect, test } from '@playwright/test'
import { readdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join, relative } from 'node:path'

// Runs axe in a real browser, where layout exists: colour contrast and "label in name" need it, and jsdom (src/a11y.test.tsx) cannot check them.
const dist = join(import.meta.dirname, '../dist')
const axePath = createRequire(import.meta.url).resolve('axe-core/axe.min.js')

function routes(dir = dist): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? routes(join(dir, entry.name)) : entry.name === 'index.html' ? [`/${relative(dist, dir)}`] : [],
  )
}

// A component page repeats the component's landmarks across its demos; products do not. The home page's freehand card is
// a deliberate bad example.
const disabledRules = ['landmark-unique']
// WCAG 1.4.3 exempts inactive components, so a disabled option's faded label is not checked.
const exclude = ['[data-drift]', '[data-slot="labelled-control"]:has(:disabled)']

const themes = (['default', 'clinic', 'warm'] as const).flatMap((tenant) => (['light', 'dark'] as const).map((mode) => ({ tenant, mode })))

for (const { tenant, mode } of themes) {
  for (const route of routes()) {
    test(`${route} has no axe violations in ${tenant} ${mode}`, async ({ page }) => {
      await page.addInitScript(([t, m]) => {
        localStorage.setItem('ds-tenant', t)
        localStorage.setItem('ds-mode', m)
      }, [tenant, mode])
      await page.goto(route)
      await page.locator('h1').first().waitFor()
      await page.waitForLoadState('networkidle')
      await page.addScriptTag({ path: axePath })
      const violations = await page.evaluate(
        async ({ disabledRules, exclude }) => {
          const axe = (window as unknown as { axe: { run: (context: unknown, options: unknown) => Promise<{ violations: { id: string; nodes: { target: string[]; failureSummary?: string }[] }[] }> } }).axe
          const result = await axe.run({ exclude: exclude.map((selector) => [selector]) }, { rules: Object.fromEntries(disabledRules.map((id) => [id, { enabled: false }])) })
          // A media thumbnail shows a short length ("26 s") and is named with the spoken one ("26 seconds"), so label-in-name
          // is held to its title and to the first number of its length.
          const spoken = (selector: string) => {
            const target = document.querySelector(selector)
            const title = target?.querySelector('[data-slot=media-thumbnail-title]')?.textContent ?? ''
            const length = target?.querySelector('[data-slot=media-thumbnail-plate]')?.textContent?.match(/\d+/)?.[0] ?? ''
            const label = target?.getAttribute('aria-label') ?? ''
            return target?.matches('[data-slot=media-thumbnail-target]') && label.includes(title) && label.includes(length)
          }
          return result.violations.flatMap((violation) => violation.nodes.filter((node) => violation.id !== 'label-content-name-mismatch' || !spoken(node.target.join(' '))).map((node) => `${violation.id}: ${node.target.join(' ')} — ${node.failureSummary?.split('\n')[1]?.trim() ?? ''}`))
        },
        { disabledRules, exclude },
      )
      expect(violations).toEqual([])
    })
  }
}

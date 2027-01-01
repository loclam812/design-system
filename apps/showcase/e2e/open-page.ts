import { expect, type Page } from '@playwright/test'

/**
 * Opens a page and waits until it is drawn, all its demos are there and its fonts are loaded. The page itself loads
 * lazily too, so "Loading demo…" is also missing before anything is drawn; and a demo that mounts late changes which
 * part is the first or last of its name. It does not wait for the network to go quiet: one request that stays open, as
 * a video's can, held a case until its time was up.
 */
export async function openPage(page: Page, route: string) {
  await page.goto(route)
  await expect(page.locator('h1').first()).toBeAttached()
  if (/^\/components\/./.test(route)) await expect(page.locator('main section[aria-labelledby]').first()).toBeAttached()
  await expect(page.getByText('Loading demo…')).toHaveCount(0)
  await page.evaluate(async () => {
    await document.fonts.ready
  })
}

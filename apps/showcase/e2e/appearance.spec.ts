import { expect, test, type Locator } from '@playwright/test'
import { readdirSync } from 'node:fs'
import { join } from 'node:path'

// What a person sees in the normal mode. The unit tests run without layout or paint, and forced colors has its own spec.

test.use({ deviceScaleFactor: 4 })

/** The painted colours along the middle of a 16px circle, at these distances from its centre. */
async function across(item: Locator, distances: number[]) {
  const shot = (await item.screenshot({ animations: 'disabled' })).toString('base64')
  return item.page().evaluate(async ([data, xs]) => {
    const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob())
    const context = new OffscreenCanvas(image.width, image.height).getContext('2d')!
    context.drawImage(image, 0, 0)
    return xs.map((x) => context.getImageData(image.width / 2 + (x * image.height) / 16, image.height / 2, 1, 1).data.join())
  }, [shot, distances] as const)
}

for (const mode of ['light', 'dark'] as const) {
  test(`a chosen radio is a ring, a gap and a dot, ${mode}`, async ({ page }) => {
    await page.addInitScript((m) => localStorage.setItem('ds-mode', m), mode)
    await page.goto('/components/radio-group')
    const chosen = page.getByRole('radio', { name: 'Clinic visit', exact: true })
    await expect(chosen).toBeChecked()
    const [surface] = await across(page.getByRole('radio', { name: 'Video call', exact: true }), [0])
    const [ring, gapStart, dot, gapEnd, ringEnd] = await across(chosen, [-7.5, -5.5, 0, 5.5, 7.5])
    expect([gapStart, gapEnd]).toEqual([surface, surface])
    for (const mark of [ring, dot, ringEnd]) expect(mark).not.toBe(surface)
  })
}

test('an invalid control has the danger border, on or off', async ({ page }) => {
  await page.goto('/components/field')
  const invalid = page.locator('main :is([role=switch], [role=checkbox], [role=combobox], input:not([type=file]), textarea)[aria-invalid=true]')
  await expect(invalid.first()).toBeVisible()
  const danger = await invalid.first().evaluate((element) => {
    const probe = element.ownerDocument.body.appendChild(document.createElement('i'))
    probe.style.color = 'var(--danger)'
    const color = getComputedStyle(probe).color
    probe.remove()
    return color
  })
  for (const control of await invalid.all()) await expect.soft(control).toHaveCSS('border-top-color', danger)
  for (const control of [page.getByRole('switch', { name: 'Invalid setting' }), page.getByRole('checkbox', { name: 'Invalid consent' }), page.getByRole('radio', { name: 'Choice A' })]) {
    await expect.soft(control).toHaveCSS('border-top-color', danger)
    await control.click()
    await expect(control).toBeChecked()
    await expect.soft(control).toHaveCSS('border-top-color', danger)
  }
})

test('no avatar in a group covers the initials beside it', async ({ page }) => {
  await page.goto('/components/avatar')
  const group = page.locator('main [data-slot=avatar-group]').first()
  await expect(group).toBeVisible()
  const room = await group.evaluate((element) => {
    const avatars = [...element.children]
    return avatars.slice(1).map((next, i) => {
      const text = document.createRange()
      text.selectNodeContents(avatars[i]!.querySelector('[data-slot=avatar-fallback]')!)
      return next.getBoundingClientRect().left - text.getBoundingClientRect().right
    })
  })
  expect(room.length).toBeGreaterThan(1)
  expect(Math.min(...room)).toBeGreaterThanOrEqual(0)
})

for (const [part, slug, selector] of [
  ['a chosen day', 'calendar', '[data-selected] > button:disabled'],
  ['an accordion title', 'accordion', '[data-slot=accordion-trigger]:disabled'],
  ['a tab', 'tabs', '[data-slot=tabs-trigger]:disabled'],
  ['a segmented item', 'segmented-control', '[data-slot=segmented-control-item]:disabled'],
] as const) {
  test(`${part} that is not available looks the same under the pointer`, async ({ page }) => {
    await page.goto(`/components/${slug}`)
    const target = page.locator(`main ${selector}`).first()
    await target.scrollIntoViewIfNeeded()
    const rest = await target.screenshot({ animations: 'disabled' })
    await target.hover({ force: true })
    expect((await target.screenshot({ animations: 'disabled' })).equals(rest)).toBe(true)
  })
}

test('a chosen time that is booked keeps its fill under the pointer', async ({ page }) => {
  await page.goto('/components/time-picker')
  await page.getByRole('combobox', { name: 'Current appointment, locked' }).click()
  const slot = page.locator('[data-slot=time-picker-slot][aria-selected=true]:disabled')
  // A popup is placed a frame after it mounts.
  await expect(slot).toBeInViewport()
  const rest = await slot.evaluate((element) => getComputedStyle(element).backgroundColor)
  await slot.hover({ force: true })
  await expect(slot).toHaveCSS('background-color', rest)
})

test('an invalid drop zone keeps its danger border under the pointer', async ({ page }) => {
  await page.goto('/components/field')
  const zone = page.locator('main [data-slot=file-upload]')
  await zone.scrollIntoViewIfNeeded()
  const danger = await zone.evaluate((element) => getComputedStyle(element).borderTopColor)
  await zone.hover()
  await expect(zone).toHaveCSS('border-top-color', danger)
})

test('a segmented item and a toggle answer the pointer', async ({ page }) => {
  for (const slug of ['segmented-control', 'toggle-group']) {
    await page.goto(`/components/${slug}`)
    const off = page.locator(`main [data-slot=${slug}-item][data-state=off]:enabled`).last()
    const rest = await off.evaluate((element) => getComputedStyle(element).color)
    await off.hover()
    await expect(off).not.toHaveCSS('color', rest)
  }
})

test('the segmented thumb stays under the chosen item in both directions', async ({ page }) => {
  // The text of every control whose thumb is not where its chosen item is.
  const misplaced = () =>
    page.locator('[data-slot=segmented-control]').evaluateAll((controls) =>
      controls.flatMap((control) => {
        const thumb = control.querySelector('[data-slot=segmented-control-thumb]')!.getBoundingClientRect()
        const item = control.querySelector('[aria-checked=true]')!.getBoundingClientRect()
        return item.width === 0 || Math.abs(thumb.left - item.left) + Math.abs(thumb.right - item.right) <= 2 ? [] : [control.textContent]
      }),
    )
  await page.goto('/components/segmented-control')
  await expect(page.locator('main [data-slot=segmented-control]').first()).toBeVisible()
  await expect.poll(misplaced).toEqual([])
  for (const direction of ['RTL', 'LTR', 'RTL']) {
    await page.getByRole('radio', { name: direction, exact: true }).click()
    await expect(page.locator('html')).toHaveAttribute('dir', direction.toLowerCase())
    await expect.poll(misplaced).toEqual([])
  }
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
  await expect.poll(misplaced).toEqual([])
})

test('numbers keep their order in right-to-left', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('ds-dir', 'rtl'))
  await page.goto('/components/otp-input')
  const code = page.locator('main [data-slot=otp-input]').first()
  await expect(code).toBeVisible()
  const { boxes, end, holder } = await code.evaluate((element) => ({
    boxes: [...element.querySelectorAll('input')].map((box) => box.getBoundingClientRect().left),
    end: Math.max(...[...element.querySelectorAll('input')].map((box) => box.getBoundingClientRect().right)),
    holder: element.getBoundingClientRect().right,
  }))
  expect(boxes).toEqual([...boxes].sort((a, b) => a - b))
  expect(Math.abs(end - holder)).toBeLessThanOrEqual(1)
  await page.goto('/components/avatar')
  await expect(page.locator('main [data-slot=avatar-group]').getByText('+2')).toHaveCSS('direction', 'ltr')
  await page.goto('/components/file-upload')
  await expect(page.locator('main [data-slot=file-item]').getByText('1.2 MB')).toHaveCSS('direction', 'ltr')
})

test('the columns of a table line up with their heads in right-to-left', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('ds-dir', 'rtl'))
  await page.goto('/components/table')
  const table = page.getByRole('table', { name: 'Appointments' }).first()
  await expect(table).toBeVisible()
  for (const cell of await table.getByRole('row').nth(1).getByRole('cell').all()) {
    expect(await cell.evaluate((element) => getComputedStyle(element).textAlign)).not.toMatch(/left|right/)
  }
})

test('a switch that is saving looks the same under the pointer', async ({ page }) => {
  await page.goto('/components/switch')
  const switches = page.locator('main [role=switch][aria-busy=true]')
  await expect(switches).toHaveCount(2)
  for (const saving of await switches.all()) {
    await saving.scrollIntoViewIfNeeded()
    const look = () => saving.evaluate((element) => [getComputedStyle(element).backgroundColor, getComputedStyle(element).borderTopColor])
    const rest = await look()
    await saving.hover({ force: true })
    expect(await look()).toEqual(rest)
  }
})

test.describe('on a touch screen', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } })

  // Safari on iPhone zooms the page into a field whose text is smaller.
  test('the text of every field is at least 16px', async ({ page }) => {
    for (const [slug, open] of [['input'], ['number-input'], ['search-field'], ['combobox', 'combobox-trigger'], ['multi-select', 'multi-select-trigger'], ['command-palette', 'command-palette-trigger']]) {
      await page.goto(`/components/${slug}`)
      if (open) await page.locator(`main [data-slot=${open}]`).first().click()
      const fields = page.locator('input:is([type=text], [type=search], [role=combobox], :not([type])):visible, textarea:visible')
      await expect(fields.first()).toBeVisible()
      for (const field of await fields.all()) expect(parseFloat(await field.evaluate((element) => getComputedStyle(element).fontSize)), slug).toBeGreaterThanOrEqual(16)
    }
  })
})

test('a page of previews has one main and none of their skip links', async ({ page }) => {
  for (const route of ['/', '/examples', '/layouts', '/components']) {
    await page.goto(route)
    await expect(page.locator('h1').first()).toBeVisible()
    await page.waitForLoadState('networkidle')
    await expect(page.locator('main'), route).toHaveCount(1)
    await expect(page.locator('[data-slot=app-shell-skip]'), route).toHaveCount(0)
  }
})

// A percentage size inside a track that shrinks to its content ends at 0: the part is in the DOM and never on screen.
for (const file of readdirSync(join(import.meta.dirname, '../dist/components'), { withFileTypes: true }).filter((entry) => entry.isDirectory())) {
  const slug = file.name
  test(`every painted part of ${slug} has a size, and every button the hand`, async ({ page }) => {
    await page.goto(`/components/${slug}`)
    await page.waitForLoadState('networkidle')
    await expect(page.getByText('Loading demo…')).toHaveCount(0)
    const collapsed = await page.locator('main [data-slot]').evaluateAll((parts) =>
      parts
        .filter((part) => {
          const { width, height } = part.getBoundingClientRect()
          const { backgroundColor, boxShadow, position } = getComputedStyle(part)
          const painted = !/^(transparent|rgba\(0, 0, 0, 0\))$/.test(backgroundColor) || boxShadow !== 'none'
          return part.checkVisibility() && position !== 'absolute' && painted && width === 0 && height === 0
        })
        .map((part) => part.getAttribute('data-slot')),
    )
    expect(collapsed).toEqual([])
    const arrows = await page.locator('main button:enabled:not([aria-disabled=true])').evaluateAll((buttons) =>
      buttons.filter((button) => button.checkVisibility() && getComputedStyle(button).cursor === 'default').map((button) => button.textContent),
    )
    expect(arrows).toEqual([])
  })
}

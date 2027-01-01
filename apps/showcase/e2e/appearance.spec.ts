import { expect, test, type Locator, type Page } from '@playwright/test'
import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import { openPage } from './open-page'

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
    await openPage(page, '/components/radio-group')
    const chosen = page.getByRole('radio', { name: 'Clinic visit', exact: true })
    await expect(chosen).toBeChecked()
    const [surface] = await across(page.getByRole('radio', { name: 'Video call', exact: true }), [0])
    const [ring, gapStart, dot, gapEnd, ringEnd] = await across(chosen, [-7.5, -5.5, 0, 5.5, 7.5])
    expect([gapStart, gapEnd]).toEqual([surface, surface])
    for (const mark of [ring, dot, ringEnd]) expect(mark).not.toBe(surface)
  })
}

test('an invalid control has the danger border, on or off', async ({ page }) => {
  await openPage(page, '/components/field')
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
  await openPage(page, '/components/avatar')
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
    await openPage(page, `/components/${slug}`)
    const target = page.locator(`main ${selector}`).first()
    await target.scrollIntoViewIfNeeded()
    const rest = await target.screenshot({ animations: 'disabled' })
    await target.hover({ force: true })
    expect((await target.screenshot({ animations: 'disabled' })).equals(rest)).toBe(true)
  })
}

test('a chosen time that is booked keeps its fill under the pointer', async ({ page }) => {
  await openPage(page, '/components/time-picker')
  await page.getByRole('combobox', { name: 'Current appointment, locked' }).click()
  const slot = page.locator('[data-slot=time-picker-slot][aria-selected=true]:disabled')
  // A popup is placed a frame after it mounts.
  await expect(slot).toBeInViewport()
  const rest = await slot.evaluate((element) => getComputedStyle(element).backgroundColor)
  await slot.hover({ force: true })
  await expect(slot).toHaveCSS('background-color', rest)
})

test('an invalid drop zone keeps its danger border under the pointer', async ({ page }) => {
  await openPage(page, '/components/field')
  const zone = page.locator('main [data-slot=file-upload]')
  await zone.scrollIntoViewIfNeeded()
  const danger = await zone.evaluate((element) => getComputedStyle(element).borderTopColor)
  await zone.hover()
  await expect(zone).toHaveCSS('border-top-color', danger)
})

test('a segmented item and a toggle answer the pointer', async ({ page }) => {
  for (const slug of ['segmented-control', 'toggle-group']) {
    await openPage(page, `/components/${slug}`)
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
  await openPage(page, '/components/segmented-control')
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
  await openPage(page, '/components/otp-input')
  const code = page.locator('main [data-slot=otp-input]').first()
  await expect(code).toBeVisible()
  const { boxes, end, holder } = await code.evaluate((element) => ({
    boxes: [...element.querySelectorAll('input')].map((box) => box.getBoundingClientRect().left),
    end: Math.max(...[...element.querySelectorAll('input')].map((box) => box.getBoundingClientRect().right)),
    holder: element.getBoundingClientRect().right,
  }))
  expect(boxes).toEqual([...boxes].sort((a, b) => a - b))
  expect(Math.abs(end - holder)).toBeLessThanOrEqual(1)
  await openPage(page, '/components/avatar')
  await expect(page.locator('main [data-slot=avatar-group]').getByText('+2')).toHaveCSS('direction', 'ltr')
  await openPage(page, '/components/file-upload')
  await expect(page.locator('main [data-slot=file-item]').getByText('1.2 MB')).toHaveCSS('direction', 'ltr')
})

test('the columns of a table line up with their heads in right-to-left', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('ds-dir', 'rtl'))
  await openPage(page, '/components/table')
  const table = page.getByRole('table', { name: 'Appointments' }).first()
  await expect(table).toBeVisible()
  for (const cell of await table.getByRole('row').nth(1).getByRole('cell').all()) {
    expect(await cell.evaluate((element) => getComputedStyle(element).textAlign)).not.toMatch(/left|right/)
  }
})

test('a switch that is saving looks the same under the pointer', async ({ page }) => {
  await openPage(page, '/components/switch')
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
      await openPage(page, `/components/${slug}`)
      if (open) await page.locator(`main [data-slot=${open}]`).first().click()
      const fields = page.locator('input:is([type=text], [type=search], [role=combobox], :not([type])):visible, textarea:visible')
      await expect(fields.first()).toBeVisible()
      for (const field of await fields.all()) expect(parseFloat(await field.evaluate((element) => getComputedStyle(element).fontSize)), slug).toBeGreaterThanOrEqual(16)
    }
  })
})

test('a page of previews has one main and none of their skip links', async ({ page }) => {
  for (const route of ['/', '/examples', '/layouts', '/components']) {
    await openPage(page, route)
    await expect(page.locator('main'), route).toHaveCount(1)
    await expect(page.locator('[data-slot=app-shell-skip]'), route).toHaveCount(0)
  }
})

// A percentage size inside a track that shrinks to its content ends at 0: the part is in the DOM and never on screen.
for (const file of readdirSync(join(import.meta.dirname, '../dist/components'), { withFileTypes: true }).filter((entry) => entry.isDirectory())) {
  const slug = file.name
  test(`every painted part of ${slug} has a size, and every button the hand`, async ({ page }) => {
    await openPage(page, `/components/${slug}`)
    await expect.poll(() => page.evaluate(() => [...document.images].every((image) => image.complete || image.loading === 'lazy')), 'every picture is there').toBe(true)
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

const token = (page: Page, name: string) =>
  page.evaluate((variable) => {
    const probe = document.body.appendChild(document.createElement('i'))
    probe.style.color = `var(${variable})`
    const color = getComputedStyle(probe).color
    probe.remove()
    return color
  }, name)

const thumbnailDemo = async (page: Page, mode = 'light') => {
  await page.addInitScript((m) => localStorage.setItem('ds-mode', m), mode)
  // WebKit holds the load event for a picture in view that has begun to load, and one case never lets them finish.
  await page.goto('/components/media-thumbnail', { waitUntil: 'domcontentloaded' })
  const clips = page.getByRole('list', { name: 'Shared clips' })
  await expect(clips).toBeVisible()
  await expect(page.getByRole('link', { name: 'Open picture: Hills at night' })).toBeAttached()
  await expect(page.getByRole('group', { name: 'Last year’s tour, No longer available' })).toBeAttached()
  return { clips, tile: page.getByRole('link', { name: 'Play video: Cleaning, 8 minutes 46 seconds' }) }
}

const plateOf = (target: Locator) => target.locator('[data-slot=media-thumbnail-plate]')
const boxOf = (target: Locator) => target.locator('[data-slot=media-thumbnail-box]')

/** How far the plate sits from the box's start and bottom edges, inside its border. */
const corner = (target: Locator, side: 'left' | 'right') =>
  boxOf(target).evaluate((box, edge) => {
    const outer = box.getBoundingClientRect()
    const plate = box.querySelector('[data-slot=media-thumbnail-plate]')!.getBoundingClientRect()
    return [Math.abs(outer[edge as 'left'] - plate[edge as 'left']), outer.bottom - plate.bottom].map(Math.round)
  }, side)

for (const mode of ['light', 'dark'] as const) {
  test(`a media thumbnail has a solid plate at the bottom start, ${mode}`, async ({ page }) => {
    const { tile } = await thumbnailDemo(page, mode)
    await expect(plateOf(tile)).toHaveCSS('background-color', await token(page, '--fg'))
    await expect(plateOf(tile)).toHaveCSS('color', await token(page, '--bg'))
    await expect(plateOf(tile)).toHaveText('8 min 46 s')
    expect(await corner(tile, 'left')).toEqual([1, 1])
    await expect(boxOf(tile)).toHaveCSS('border-top-width', '1px')
    await page.evaluate(() => (document.documentElement.dir = 'rtl'))
    expect(await corner(tile, 'right')).toEqual([1, 1])
  })

  test(`a media thumbnail hovered or pressed has a primary edge and plate, ${mode}`, async ({ page }) => {
    const { tile } = await thumbnailDemo(page, mode)
    await tile.hover()
    const primary = await token(page, '--primary')
    await expect(boxOf(tile)).toHaveCSS('border-top-color', primary)
    await expect(boxOf(tile).locator('span.border-primary')).toHaveCSS('border-top-width', '1px')
    await expect(plateOf(tile)).toHaveCSS('background-color', primary)
    await expect(tile.locator('[data-slot=media-thumbnail-title]')).toHaveCSS('text-decoration-line', 'underline')
    await page.mouse.down()
    const press = await token(page, '--primary-press')
    await expect(boxOf(tile)).toHaveCSS('border-top-color', press)
    await expect(plateOf(tile)).toHaveCSS('background-color', press)
    await page.mouse.up()
  })
}

test('a long media thumbnail title takes two lines, then is cut', async ({ page }) => {
  await thumbnailDemo(page)
  const title = page.getByRole('link', { name: /A long title about replacing/ }).locator('[data-slot=media-thumbnail-title]')
  const [height, line, full] = await title.evaluate((element) => [element.clientHeight, parseFloat(getComputedStyle(element).lineHeight), element.scrollHeight])
  expect(Math.round(height / line)).toBe(2)
  expect(full).toBeGreaterThan(height)
})

test('a focused media thumbnail has the ring around picture and title', async ({ page }) => {
  const { tile } = await thumbnailDemo(page)
  await page.keyboard.press('Shift')
  await tile.focus()
  await expect.poll(() => tile.evaluate((element) => getComputedStyle(element).boxShadow)).toContain('0px 0px 0px 7px')
})

test('a small media thumbnail shows the mark alone, in its own size and colour, in a 64 by 36px row picture', async ({ page }) => {
  const { clips } = await thumbnailDemo(page)
  const row = clips.getByRole('link', { name: /Setting up the reader/ })
  const box = (await boxOf(row).boundingBox())!
  expect([box.width, box.height].map(Math.round)).toEqual([64, 36])
  await expect(plateOf(row).locator('svg')).toHaveCSS('width', '12px')
  await expect(plateOf(row).locator('svg')).toHaveCSS('color', await token(page, '--bg'))
  await expect(plateOf(row).getByText('8 min 46 s')).toBeHidden()
  await expect(clips.locator('[data-slot=media-thumbnail-box]').getByText('Still being made')).toBeHidden()
})

test('text that does not fit beside the mark goes, and is not cut', async ({ page }) => {
  await thumbnailDemo(page)
  const link = page.getByRole('link', { name: /Video abspielen/ })
  const text = plateOf(link).getByText('1 Std. 12 Min. 8 Sek.')
  await expect(text).toBeVisible()
  await link.locator('xpath=..').evaluate((element) => (element.style.width = '124px'))
  await expect(text).toBeHidden()
  await expect(plateOf(link).locator('svg')).toBeVisible()
  await link.locator('xpath=..').evaluate((element) => (element.style.width = ''))
  await expect(text).toBeVisible()
})

test('a media thumbnail that is loading is a plain box that pulses after 300ms', async ({ page }) => {
  await page.route('**/media/*.svg', () => new Promise(() => {}))
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const { tile } = await thumbnailDemo(page)
  const block = tile.locator('[data-slot=skeleton]')
  await expect(block).toHaveCSS('animation-delay', '0.3s')
  await expect(block).toHaveCSS('animation-name', 'pulse')
  await expect(block).toHaveCSS('background-color', await token(page, '--surface-3'))
  const size = (await block.boundingBox())!
  expect(Math.round(size.height)).toBeGreaterThan(80)
})

test('a media thumbnail that cannot open or has no picture says so with an icon', async ({ page }) => {
  await thumbnailDemo(page)
  const failed = page.getByRole('group', { name: 'Opening the till, Could not be made' })
  await expect(failed.getByText('Could not be made')).toBeVisible()
  await expect(failed.locator('svg')).toHaveCSS('color', await token(page, '--danger'))
  await expect(failed.locator('svg')).toHaveCSS('width', '20px')
  await expect(failed.locator('img, [data-slot=media-thumbnail-plate]')).toHaveCount(0)
  const missing = page.getByRole('link', { name: 'Play video: No still picture, 26 seconds' })
  await expect(missing.locator('[data-slot=media-thumbnail-placeholder] svg')).toBeVisible()
  const small = page.getByRole('link', { name: 'Play video: A small clip, 26 seconds' })
  await expect(small.locator('[data-slot=media-thumbnail-placeholder]')).toBeHidden()
})

test('a media thumbnail alone keeps its shape, has a width and stops at about 430px high', async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 900 })
  await thumbnailDemo(page)
  const tall = boxOf(page.getByRole('link', { name: 'Play video: Hills at night, 8 minutes 46 seconds' }))
  const demo = page.getByRole('link', { name: 'Play video: Hills at night, 8 minutes 46 seconds' }).locator('xpath=../..')
  expect((await tall.boundingBox())!.width).toBeGreaterThan(200)
  expect((await boxOf(page.getByRole('link', { name: 'Play video: The bench, 26 seconds' })).boundingBox())!.width).toBeGreaterThan(300)
  await demo.evaluate((element) => Object.assign(element.style, { width: '900px', maxWidth: 'none' }))
  for (const [name, width, height] of [['Play video: Hills at night, 8 minutes 46 seconds', 240, 427], ['Open picture: Hills at night', 430, 430], ['Open the 12 pictures of the bench', 570, 428], ['Play video: The bench, 26 seconds', 760, 428]] as const) {
    const box = boxOf(page.getByRole('link', { name }))
    await expect.poll(async () => Object.values((await box.boundingBox())!).slice(2).map(Math.round), name).toEqual([width, height])
  }
})

test('the loading rows of a List of clips have the thumbnail’s shape', async ({ page }) => {
  await thumbnailDemo(page)
  const first = page.locator('main [data-slot=list]').filter({ has: page.getByRole('status') }).locator('[data-slot=skeleton]').first()
  const box = (await first.boundingBox())!
  expect([box.width, box.height].map(Math.round)).toEqual([64, 36])
})

const meterDemo = async (page: Page, mode = 'light') => {
  await page.addInitScript((m) => localStorage.setItem('ds-mode', m), mode)
  await openPage(page, '/components/meter')
}

const meterNamed = (page: Page, name: string) => page.locator('main [data-slot=meter]').filter({ has: page.getByText(name, { exact: true }) }).first()
const part = (meter: Locator, slot: string) => meter.locator(`[data-slot=meter-${slot}]`)
const boxes = async (...targets: Locator[]) => Promise.all(targets.map(async (target) => (await target.boundingBox())!))

for (const mode of ['light', 'dark'] as const) {
  test(`a meter has its value at the end of the label line, a rounded rail with a primary fill and the amount below, ${mode}`, async ({ page }) => {
    await meterDemo(page, mode)
    const meter = meterNamed(page, 'Morning')
    await expect(part(meter, 'rail')).toHaveCSS('height', '6px')
    await expect(part(meter, 'rail')).toHaveCSS('background-color', await token(page, '--surface-3'))
    await expect(part(meter, 'fill')).toHaveCSS('background-color', await token(page, '--primary'))
    expect(parseFloat(await part(meter, 'rail').evaluate((element) => getComputedStyle(element).borderTopLeftRadius))).toBeGreaterThan(100)
    await expect(meter.getByText('45%')).toHaveCSS('font-weight', '600')
    await expect(meter.getByText('29 of 64')).toHaveCSS('color', await token(page, '--fg-muted'))
    const [own, label, value, rail, detail] = await boxes(meter, meter.getByText('Morning'), meter.getByText('45%'), part(meter, 'rail'), meter.getByText('29 of 64'))
    expect(Math.abs(value.x + value.width - (own.x + own.width))).toBeLessThan(1)
    expect(value.y).toBeLessThan(label.y + label.height)
    expect(rail.width).toBeCloseTo(own.width, 0)
    expect(detail.y).toBeGreaterThanOrEqual(rail.y + rail.height)
  })

  test(`a meter verdict is an icon and words in its tone, and the fill keeps the brand colour, ${mode}`, async ({ page }) => {
    await meterDemo(page, mode)
    for (const [name, words, color] of [['Standard', 'Below target', '--danger-soft-fg'], ['Priority', 'On target', '--success-soft-fg']] as const) {
      const meter = meterNamed(page, name)
      await expect(part(meter, 'verdict')).toHaveCSS('color', await token(page, color))
      await expect(part(meter, 'verdict').locator('svg')).toHaveCSS('width', '14px')
      await expect(part(meter, 'fill')).toHaveCSS('background-color', await token(page, '--primary'))
      expect(await meter.getByText(/ of 64/).locator('..').evaluate((element) => getComputedStyle(element, '::after').content)).toBe('"·"')
      const [amount, verdict] = await boxes(meter.getByText(/ of 64/).locator('..'), meter.getByText(words))
      expect(Math.abs(amount.y - verdict.y)).toBeLessThan(3)
    }
  })

  test(`an unknown or unreliable meter has a dashed line for a rail and a muted value, ${mode}`, async ({ page }) => {
    await meterDemo(page, mode)
    for (const [name, value] of [['Evening', '–'], ['Express', '50%']] as const) {
      const meter = meterNamed(page, name)
      const dashes = part(meter, 'line').locator('span')
      await expect(dashes).toHaveCSS('border-top-style', 'dashed')
      await expect(dashes).toHaveCSS('border-top-color', await token(page, '--border-strong'))
      await expect(part(meter, 'line')).toHaveCSS('height', '6px')
      await expect(meter.getByText(value, { exact: true })).toHaveCSS('color', await token(page, '--fg-muted'))
      await expect(part(meter, 'rail')).toHaveCount(0)
    }
  })

  test(`a loading meter shows its label with a skeleton for the value and the rail, and a failed stack a message with Retry, ${mode}`, async ({ page }) => {
    await meterDemo(page, mode)
    const loading = page.locator('main [data-slot=meter]:has([data-slot=skeleton])').first()
    await expect(loading.getByText('Morning')).toBeVisible()
    const [own, value, rail] = await boxes(loading, loading.locator('[data-slot=skeleton]').first(), loading.locator('[data-slot=skeleton]').last())
    expect(Math.round(value.width)).toBe(32)
    expect(Math.abs(value.x + value.width - (own.x + own.width))).toBeLessThan(1)
    expect([rail.width, rail.height].map(Math.round)).toEqual([Math.round(own.width), 6])
    await page.getByRole('radio', { name: 'Failed' }).click()
    const [message, retry] = await boxes(page.getByText('Could not load the bookings.'), page.getByRole('button', { name: 'Retry' }))
    expect(retry.x).toBeGreaterThan(message.x + message.width)
  })
}

test('a meter draws no fill for zero, stops at full, and keeps 6px of fill and of gap', async ({ page }) => {
  await meterDemo(page)
  await expect(part(meterNamed(page, 'None booked'), 'fill')).toHaveCSS('width', '0px')
  const widths = async (name: string) => (await boxes(part(meterNamed(page, name), 'rail'), part(meterNamed(page, name), 'fill'))).map((box) => box.width)
  const [rail, few] = await widths('Almost none')
  expect(Math.round(few!)).toBe(6)
  const [, most] = await widths('Almost all')
  expect(Math.round(rail! - most!)).toBe(6)
  for (const name of ['All booked', 'Just over', 'Overbooked']) expect((await widths(name))[1]).toBeCloseTo(rail!, 0)
})

test('a long meter label wraps beside a value that stays whole, and one named by its title has no label line', async ({ page }) => {
  await meterDemo(page)
  const long = meterNamed(page, 'Payment reminders sent before the due date')
  const [label, value] = await boxes(long.getByText('Payment reminders'), long.getByText('52%'))
  expect(label.height).toBeGreaterThan(value.height * 1.5)
  expect(value.height).toBeLessThan(25)
  expect(value.x).toBeGreaterThanOrEqual(label.x + label.width)
  const storage = page.getByRole('meter', { name: 'Storage used' })
  const [own, share, amount, rail] = await boxes(storage, storage.getByText('70%'), storage.getByText('7 of 10 GB'), part(storage, 'rail'))
  expect(Math.abs(share.x - own.x)).toBeLessThan(1)
  expect(amount.x).toBeGreaterThan(share.x + share.width)
  expect(amount.y).toBeLessThan(share.y + share.height)
  expect(rail.y).toBeGreaterThanOrEqual(share.y + share.height)
})

test('below 200px a meter puts its value under the label, beside the amount, with the verdict or reason under the rail', async ({ page }) => {
  await meterDemo(page)
  const card = page.locator('main [data-slot=card]').filter({ has: page.getByText('Zahlungserinnerung') })
  const inCard = (name: string) => card.locator('[data-slot=meter]').filter({ has: page.getByText(name, { exact: true }) })
  const booked = inCard('Slots booked')
  const [label, value, amount, rail] = await boxes(booked.getByText('Slots booked'), booked.getByText('52%'), booked.getByText('33 of 64'), part(booked, 'rail'))
  expect(value.y).toBeGreaterThanOrEqual(label.y + label.height)
  expect(amount.x).toBeGreaterThan(value.x + value.width)
  expect(rail.y).toBeGreaterThanOrEqual(amount.y + amount.height)
  const [frame] = await boxes(card)
  for (const meter of await card.locator('[data-slot=meter]').all()) expect((await meter.boundingBox())!.width).toBeLessThan(frame.width)
  await booked.evaluate((element) => { const wrap = document.createElement('div'); element.before(wrap); wrap.append(element) })
  expect((await booked.boundingBox())!.width).toBeLessThan(frame.width)
  const german = inCard('Zahlungserinnerung')
  const [word, share, long] = await boxes(german.getByText('Zahlungserinnerung'), german.getByText('100%'), german.getByText('64 von 64 Terminen'))
  // The word is wider than the column, so it breaks and nothing spills.
  expect(word.height).toBeGreaterThan(25)
  await expect.poll(() => german.getByText('Zahlungserinnerung').evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true)
  expect(long.y).toBeGreaterThanOrEqual(share.y + share.height)
  const late = inCard('Shipped on time')
  const [bar, verdict] = await boxes(part(late, 'rail'), part(late, 'verdict'))
  expect(verdict.y).toBeGreaterThanOrEqual(bar.y + bar.height)
  expect(await late.getByText('33 of 64').locator('..').evaluate((element) => getComputedStyle(element, '::after').content)).toBe('none')
  const evening = inCard('Evening')
  const [dashes, reason] = await boxes(part(evening, 'line'), evening.getByText('Not enough data'))
  expect(reason.y).toBeGreaterThanOrEqual(dashes.y + dashes.height)
  // The container crosses 200px and comes back.
  const [before] = await boxes(booked.getByText('52%'))
  await card.evaluate((element) => (element.style.width = '320px'))
  const [wide, name] = await boxes(booked.getByText('52%'), booked.getByText('Slots booked'))
  expect(wide.y).toBeLessThan(name.y + name.height)
  await card.evaluate((element) => (element.style.width = ''))
  expect((await booked.getByText('52%').boundingBox())!.y).toBeCloseTo(before.y, 0)
})

test('from 200px a meter breaks a word wider than the column, and a wrapped verdict starts its line with no dot', async ({ page }) => {
  await meterDemo(page)
  const meter = meterNamed(page, 'Standard')
  const verdict = part(meter, 'verdict')
  await meter.evaluate((element) => (element.style.width = '220px'))
  await verdict.locator('span').evaluate((element) => (element.textContent = 'Zahlungserinnerungsschreibenversand'))
  const [own, news, amount] = await boxes(meter, verdict, meter.getByText('33 of 64'))
  expect(news.y).toBeGreaterThanOrEqual(amount.y + amount.height)
  expect(news.x + news.width).toBeLessThanOrEqual(own.x + own.width + 0.5)
  expect(Math.abs(news.x - own.x)).toBeLessThan(1)
  expect(await verdict.evaluate((element) => getComputedStyle(element, '::before').content)).toBe('none')
})

test('a meter demo fits a 320px page', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await meterDemo(page)
  for (const name of ['None booked', 'Morning']) {
    const meter = page.locator('main [data-slot=meter]').filter({ has: page.getByText(name, { exact: true }) }).last()
    await expect.poll(() => meter.evaluate((element) => {
      let box = element.parentElement!
      while (getComputedStyle(box).overflowX !== 'auto') box = box.parentElement!
      return box.scrollWidth - box.clientWidth
    })).toBe(0)
  }
})

test('a meter in right-to-left fills from the right, and its value keeps its own order', async ({ page }) => {
  await meterDemo(page)
  await page.evaluate(() => (document.documentElement.dir = 'rtl'))
  const meter = meterNamed(page, 'Almost none')
  const [own, rail, fill, value] = await boxes(meter, part(meter, 'rail'), part(meter, 'fill'), meter.getByText('<1%'))
  expect(Math.abs(fill.x + fill.width - (rail.x + rail.width))).toBeLessThan(1)
  expect(Math.abs(value.x - own.x)).toBeLessThan(1)
})

test('a meter’s fill moves to a new length, at once under reduced motion', async ({ page }) => {
  await meterDemo(page)
  const fill = part(meterNamed(page, 'Morning'), 'fill')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect(fill).toHaveCSS('transition-property', 'width')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(fill).toHaveCSS('transition-property', 'none')
})

const topNavDemo = async (page: Page, { mode = 'light', demo = 0, width = 1000 } = {}) => {
  await page.setViewportSize({ width: 1400, height: 900 })
  await page.addInitScript((m) => localStorage.setItem('ds-mode', m), mode)
  await openPage(page, '/components/top-nav')
  const shell = page.locator('main [data-slot=app-shell]').nth(demo)
  const resize = (to: number) =>
    shell.evaluate((element, px) => {
      const frame = element.closest<HTMLElement>('.resize-x')!
      frame.style.width = `${px}px`
      frame.style.maxWidth = 'none'
    }, to)
  // The 320px demo sets its own width inside the frame.
  await resize(width)
  await shell.scrollIntoViewIfNeeded()
  const bar = shell.locator('[data-slot=app-bar]')
  const nav = bar.locator('[data-slot=top-nav]')
  return { shell, bar, nav, resize, item: (name: string) => nav.getByRole('link', { name: new RegExp(`^${name}`) }), menu: bar.getByRole('button', { name: 'Open navigation' }) }
}
const line = (target: Locator) =>
  target.evaluate((element) => {
    const after = getComputedStyle(element, '::after')
    const bar = element.closest('[data-slot=app-bar]')!.getBoundingClientRect()
    // The distance from the line's lower edge to the bar's, whose 1px border lies under it.
    return { content: after.content, height: after.height, color: after.backgroundColor, gap: Math.round(bar.bottom - (element.getBoundingClientRect().bottom - parseFloat(after.bottom))) }
  })

for (const mode of ['light', 'dark'] as const) {
  test(`the current destination has a soft fill and a primary line on the bar’s edge, which hover and press keep, ${mode}`, async ({ page }) => {
    const { item } = await topNavDemo(page, { mode })
    const current = item('Today')
    const other = item('Patients')
    const fill = await token(page, '--primary-soft')
    // WebKit starts dragging a link whose pointer moves while held, and then keeps it pressed.
    for (const link of [current, other]) await link.evaluate((element) => element.setAttribute('draggable', 'false'))
    await expect(current).toHaveCSS('background-color', fill)
    await expect(current).toHaveCSS('color', await token(page, '--primary-soft-fg'))
    expect(await line(current)).toEqual({ content: '""', height: '2px', color: await token(page, '--primary'), gap: 1 })
    await expect(other).toHaveCSS('color', await token(page, '--fg-muted'))
    expect((await line(other)).content).toBe('none')
    await current.hover()
    await page.mouse.down()
    await expect(current).toHaveCSS('background-color', fill)
    await page.mouse.move(0, 0)
    await page.mouse.up()
    await other.hover()
    await expect(other).toHaveCSS('background-color', await token(page, '--surface-2'))
    await page.mouse.down()
    await expect(other).toHaveCSS('background-color', await token(page, '--surface-3'))
    await page.mouse.move(0, 0)
    await page.mouse.up()
  })
}

test('a focused destination has the ring inside it, and the current one keeps its fill', async ({ page }) => {
  const { item } = await topNavDemo(page)
  await page.keyboard.press('Shift')
  await item('Today').focus()
  await expect.poll(() => item('Today').evaluate((element) => getComputedStyle(element).boxShadow)).toContain('inset')
  await expect(item('Today')).toHaveCSS('background-color', await token(page, '--primary-soft'))
})

test('a page that is opening has a progress line over the bar, and the old destination keeps the mark', async ({ page }) => {
  const { shell, item } = await topNavDemo(page)
  await item('Patients').click()
  const progress = shell.locator('xpath=..').getByRole('status').filter({ hasText: 'Loading page' })
  await expect(progress).toHaveCSS('border-top-width', '2px')
  await expect(item('Today')).toHaveAttribute('aria-current', 'page')
  await expect(shell.getByRole('heading', { name: 'Patients' })).toBeFocused()
  await expect(item('Patients')).toHaveAttribute('aria-current', 'page')
})

test('below its limit the row gives way to the menu button, and focus and the drawer follow the width', async ({ page }) => {
  const { shell, nav, menu, item, resize } = await topNavDemo(page)
  await expect(menu).toBeHidden()
  await expect(shell.locator('[data-slot=app-shell-sidebar]')).toHaveCount(0)
  await item('Team').focus()
  await resize(700)
  await expect(nav).toBeHidden()
  await expect(menu).toBeFocused()
  await menu.press('Enter')
  const drawer = page.getByRole('dialog', { name: 'Navigation' })
  await expect(drawer.getByRole('link', { name: 'Today' })).toHaveAttribute('aria-current', 'page')
  await resize(1000)
  await expect(drawer).toHaveCount(0)
  await expect(item('Today')).toBeFocused()
  await resize(700)
  await expect(menu).toBeFocused()
  await resize(1000)
  await expect(item('Today')).toBeFocused()
})

test('at 320px the brand is its mark, the scope truncates and the language switch leaves the bar', async ({ page }) => {
  const { bar } = await topNavDemo(page, { demo: 1 })
  expect((await bar.boundingBox())!.width).toBeLessThanOrEqual(320)
  expect((await bar.getByRole('link', { name: 'Praxis Mitte' }).boundingBox())!.width).toBeCloseTo(28, 0)
  await expect(bar.getByRole('combobox', { name: 'Language' })).toBeHidden()
  const value = bar.getByRole('combobox', { name: 'Practice' }).locator('span').first()
  expect(await value.evaluate((element) => element.scrollWidth > element.clientWidth && getComputedStyle(element).textOverflow === 'ellipsis')).toBe(true)
  expect(await bar.evaluate((element) => element.scrollWidth - element.clientWidth)).toBe(0)
})

test('a row that is too wide scrolls alone, with the current destination and its line in view', async ({ page }) => {
  const { nav, item } = await topNavDemo(page, { demo: 3, width: 800 })
  await expect.poll(() => nav.evaluate((element) => element.scrollWidth > element.clientWidth && element.scrollLeft > 0)).toBe(true)
  const [own, current] = await boxes(nav, item('Einstellungen'))
  expect(current.x + current.width).toBeLessThanOrEqual(own.x + own.width + 1)
  expect((await line(item('Einstellungen'))).gap).toBe(1)
  expect(await item('Kundenverwaltung').evaluate((element) => element.getClientRects().length === 1 && element.scrollWidth <= element.clientWidth)).toBe(true)
})

test('destinations that are loading are three boxes, and a failed list leaves the brand alone in the bar', async ({ page }) => {
  const { bar, nav, shell } = await topNavDemo(page, { demo: 2, width: 900 })
  await expect(nav.locator('[data-slot=skeleton]')).toHaveCount(3)
  await expect(nav.locator('[data-slot=skeleton]').first()).toBeVisible()
  await page.getByRole('radio', { name: 'Failed' }).click()
  await expect(nav).toHaveCount(0)
  await expect(bar.getByRole('button')).toHaveCount(0)
  await expect(shell.getByRole('alert')).toContainText('Sections could not load.')
})

test('a top navigation in right-to-left starts at the right', async ({ page }) => {
  const { bar, item } = await topNavDemo(page)
  await page.evaluate(() => (document.documentElement.dir = 'rtl'))
  const [own, first, second] = await boxes(bar, item('Today'), item('Patients'))
  expect(second.x + second.width).toBeLessThanOrEqual(first.x)
  expect(first.x).toBeGreaterThan(own.x + own.width / 2)
})

// Demos in order: Today 390, German 320, six destinations, booking form, low, loading.
const bottomNavDemo = async (page: Page, { mode = 'light', demo = 0, dir = 'ltr' } = {}) => {
  await page.setViewportSize({ width: 1400, height: 900 })
  await page.addInitScript(([m, d]) => {
    localStorage.setItem('ds-mode', m!)
    localStorage.setItem('ds-dir', d!)
  }, [mode, dir])
  await openPage(page, '/components/bottom-nav')
  await expect(page.locator('main [data-slot=app-shell]')).toHaveCount(6)
  const shell = page.locator('main [data-slot=app-shell]').nth(demo)
  await shell.scrollIntoViewIfNeeded()
  const bar = shell.locator('[data-slot=bottom-nav]')
  return { shell, bar, item: (name: string) => bar.getByRole('link', { name: new RegExp(`^${name}`) }), more: bar.getByRole('button', { name: /^More/ }), menu: shell.getByRole('button', { name: 'Open navigation' }) }
}
const bottomMark = (target: Locator) =>
  target.evaluate((element) => {
    const after = getComputedStyle(element, '::after')
    const pill = getComputedStyle(element.querySelector('[data-slot=bottom-nav-pill]')!)
    return { line: after.content === 'none' ? 'none' : `${after.height} ${after.top} ${after.backgroundColor}`, pill: pill.backgroundColor }
  })
const clear = 'rgba(0, 0, 0, 0)'

for (const mode of ['light', 'dark'] as const) {
  test(`the bottom bar’s current destination has a pill and a line on its upper edge, which hover and press keep, ${mode}`, async ({ page }) => {
    const { bar, item } = await bottomNavDemo(page, { mode })
    const current = item('Today')
    const other = item('Patients')
    for (const link of [current, other]) await link.evaluate((element) => element.setAttribute('draggable', 'false'))
    const marked = { line: `2px 0px ${await token(page, '--primary')}`, pill: await token(page, '--primary-soft') }
    expect(await bottomMark(current)).toEqual(marked)
    expect(await bottomMark(other)).toEqual({ line: 'none', pill: clear })
    await expect(current).toHaveCSS('color', await token(page, '--primary-soft-fg'))
    await expect(other).toHaveCSS('color', await token(page, '--fg-muted'))
    expect((await bar.boundingBox())!.height).toBeCloseTo(56, 0)
    const icon = await current.locator('svg').boundingBox()
    expect(icon!.height).toBeCloseTo(20, 0)
    await current.hover()
    await page.mouse.down()
    await expect(current).toHaveCSS('background-color', clear)
    expect(await bottomMark(current)).toEqual(marked)
    await page.mouse.move(0, 0)
    await page.mouse.up()
    await other.hover()
    await expect(other).toHaveCSS('background-color', await token(page, '--surface-2'))
    await page.mouse.down()
    await expect(other).toHaveCSS('background-color', await token(page, '--surface-3'))
    await page.mouse.move(0, 0)
    await page.mouse.up()
  })
}

test('the bottom bar’s focus ring is inside the cell, and the count sits on the icon’s end corner', async ({ page }) => {
  const { bar, item } = await bottomNavDemo(page)
  await page.keyboard.press('Shift')
  await item('Today').focus()
  await expect.poll(() => item('Today').evaluate((element) => getComputedStyle(element).boxShadow)).toContain('inset')
  const icon = (await item('Patients').locator('svg').boundingBox())!
  const count = (await bar.locator('[data-slot=badge]').boundingBox())!
  expect(count.height).toBeCloseTo(16, 0)
  expect(count.x).toBeGreaterThan(icon.x + icon.width / 2)
  expect(count.y).toBeLessThan(icon.y + icon.height / 2)
})

test('right-to-left, the bottom bar starts at the right and the count moves to the other corner', async ({ page }) => {
  const { bar, item } = await bottomNavDemo(page, { dir: 'rtl' })
  expect((await item('Today').boundingBox())!.x).toBeGreaterThan((await item('Settings').boundingBox())!.x)
  const icon = (await item('Patients').locator('svg').boundingBox())!
  const count = (await bar.locator('[data-slot=badge]').boundingBox())!
  expect(count.x + count.width).toBeLessThan(icon.x + icon.width / 2)
})

test('a long label at 320px takes a second line, is never cut, and every cell grows with it', async ({ page }) => {
  const { bar } = await bottomNavDemo(page, { demo: 1 })
  expect((await bar.boundingBox())!.width).toBeCloseTo(320, 0)
  const cells = await bar.getByRole('link').evaluateAll((links) => links.map((link) => ({ width: link.clientWidth, height: link.clientHeight, cut: link.scrollWidth > link.clientWidth })))
  expect(new Set(cells.map((cell) => `${cell.width}x${cell.height}`)).size).toBe(1)
  expect(cells.some((cell) => cell.cut)).toBe(false)
  expect(cells[0]!.height).toBeGreaterThanOrEqual(68)
  // The two-line cell is the tallest; the others must still start where it does.
  const icons = await bar.locator('svg').evaluateAll((svgs) => svgs.map((svg) => Math.round(svg.getBoundingClientRect().top)))
  expect(new Set(icons).size).toBe(1)
})

test('the current destination under More gives More the mark, and the drawer returns focus to it', async ({ page }) => {
  const { bar, more, menu } = await bottomNavDemo(page, { demo: 2 })
  await expect(menu).toBeHidden()
  await expect(bar.locator(':scope > *')).toHaveCount(5)
  await expect(more).toHaveAccessibleName(/More\s*, 7 waiting/)
  expect((await bottomMark(more)).line).toBe('none')
  await more.click()
  const drawer = page.getByRole('dialog', { name: 'Navigation' })
  await expect(drawer.getByRole('link')).toHaveCount(6)
  await drawer.getByRole('link', { name: /^Team/ }).click()
  await expect(drawer).toHaveCount(0)
  await expect(more).toBeFocused()
  await expect(more).toHaveAccessibleName(/More\s*, current: Team\s*, 7 waiting/)
  expect(await bottomMark(more)).toEqual({ line: `2px 0px ${await token(page, '--primary')}`, pill: await token(page, '--primary-soft') })
})

test('the bottom bar gives way to the menu button below 400px of height and to the sidebar from 640px, and focus follows', async ({ page }) => {
  const { shell, bar, item, menu } = await bottomNavDemo(page)
  const resize = (width: number, height: number) =>
    shell.evaluate((element, [w, h]) => {
      const frame = element.closest<HTMLElement>('.resize-x')!
      Object.assign(frame.style, { width: `${w! + 2}px`, height: `${h! + 2}px`, maxWidth: 'none' })
      Object.assign(element.parentElement!.style, { width: `${w}px` })
    }, [width, height])
  const mains = shell.getByRole('navigation', { name: 'Main' })
  await expect(mains).toHaveCount(1)
  await expect(menu).toBeHidden()
  await item('Team').focus()
  await resize(390, 300)
  await expect(bar).toBeHidden()
  await expect(menu).toBeFocused()
  await menu.press('Enter')
  const drawer = page.getByRole('dialog', { name: 'Navigation' })
  await expect(drawer).toBeVisible()
  await resize(390, 418)
  await expect(drawer).toHaveCount(0)
  await expect(item('Today')).toBeFocused()
  await resize(900, 418)
  await expect(bar).toBeHidden()
  await expect(mains).toHaveCount(1)
  await expect(shell.locator('[data-slot=app-shell-sidebar]').getByRole('link', { name: 'Today' })).toBeFocused()
  await resize(390, 418)
  await expect(item('Today')).toBeFocused()
})

test('a form’s action bar sits on the bottom bar, and the page ends above it', async ({ page }) => {
  const { shell, bar } = await bottomNavDemo(page, { demo: 3 })
  const box = (await bar.boundingBox())!
  const actions = (await shell.locator('[data-slot=action-bar]').boundingBox())!
  const main = (await shell.locator('[data-slot=app-shell-main]').boundingBox())!
  expect(actions.y + actions.height).toBeCloseTo(box.y, 0)
  expect(main.y + main.height).toBeCloseTo(box.y, 0)
})

test('a low shell has the menu button and no bottom bar; a loading bar keeps its height', async ({ page }) => {
  const low = await bottomNavDemo(page, { demo: 4 })
  await expect(low.bar).toBeHidden()
  await expect(low.menu).toBeVisible()
  const loading = page.locator('main [data-slot=app-shell]').nth(5).locator('[data-slot=bottom-nav]')
  expect((await loading.boundingBox())!.height).toBeCloseTo(56, 0)
  await expect(loading.locator('[data-slot=skeleton]')).toHaveCount(8)
})

test('with safe areas, the bar, the shell and the drawer keep clear of them', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'only Chromium can emulate safe area insets')
  const session = await page.context().newCDPSession(page)
  await session.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 16, right: 20, bottom: 34, left: 20 } })
  const { shell, bar, more } = await bottomNavDemo(page, { demo: 2 })
  await expect(bar).toHaveCSS('padding-bottom', '34px')
  await expect(shell).toHaveCSS('padding', '16px 20px 0px')
  await more.click()
  const drawer = page.getByRole('dialog', { name: 'Navigation' })
  await expect(drawer).toHaveCSS('padding', '16px 0px 34px 20px')
})

test('with safe areas in right-to-left, the drawer pads its right side', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'only Chromium can emulate safe area insets')
  const session = await page.context().newCDPSession(page)
  await session.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 16, right: 20, bottom: 34, left: 20 } })
  const { more } = await bottomNavDemo(page, { demo: 2, dir: 'rtl' })
  await more.click()
  await expect(page.getByRole('dialog', { name: 'Navigation' })).toHaveCSS('padding', '16px 20px 34px 0px')
})

// A preview's bar is not at the window's bottom and sets nothing, so the height is set here as a product's bar sets it.
test('a toast rises by the height of the bottom bar', async ({ page }) => {
  const { shell } = await bottomNavDemo(page)
  await shell.getByRole('button', { name: 'Save note' }).click()
  const toaster = page.locator('[data-sonner-toaster]')
  await expect(toaster).toHaveCSS('bottom', '24px')
  await page.evaluate(() => document.documentElement.style.setProperty('--bottom-nav-height', '56px'))
  await expect(toaster).toHaveCSS('bottom', '80px')
})

const heatMap = (page: Page, title: RegExp) => page.locator('main [data-slot=chart]').filter({ has: page.getByRole('group', { name: title }) })

/** The WCAG luminance of the pixel painted near each part's corner, clear of its dot or number, read from one picture of them all. */
async function luminancesOf(parts: Locator[]) {
  const page = parts[0]!.page()
  // One picture, and of the page: an element screenshot first waits for animation frames, which cost headless WebKit on Linux seconds each.
  await parts[0]!.evaluate((element) => element.scrollIntoView({ block: 'center' }))
  const boxes = (await Promise.all(parts.map((part) => part.boundingBox()))).map((box) => box!)
  const [x, y] = [Math.min(...boxes.map((box) => box.x)), Math.min(...boxes.map((box) => box.y))]
  const clip = { x, y, width: Math.max(...boxes.map((box) => box.x + box.width)) - x, height: Math.max(...boxes.map((box) => box.y + box.height)) - y }
  const shot = (await page.screenshot({ clip, animations: 'disabled' })).toString('base64')
  return page.evaluate(async ([data, boxes, clip]) => {
    const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob())
    const context = new OffscreenCanvas(image.width, image.height).getContext('2d')!
    context.drawImage(image, 0, 0)
    const scale = image.width / clip.width
    return boxes.map((box) => {
      const [r, g, b] = [...context.getImageData(Math.floor((box.x - clip.x + box.width * 0.15) * scale), Math.floor((box.y - clip.y + box.height * 0.2) * scale), 1, 1).data].map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4))
      return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
    })
  }, [shot, boxes, clip] as const)
}

for (const mode of ['light', 'dark'] as const) {
  test(`heat map steps are ordered by lightness and printed values stay readable, ${mode}`, async ({ page }) => {
    await page.addInitScript((m) => localStorage.setItem('ds-mode', m), mode)
    await openPage(page, '/components/chart')
    const week = heatMap(page, /^Appointments by day and hour/)
    const levels = await luminancesOf([1, 2, 3, 4, 5].map((step) => week.locator(`[data-slot=heat-cell] > [data-step="${step}"]`).first()))
    expect(levels).toEqual([...levels].sort((a, b) => (mode === 'light' ? b - a : a - b)))
    expect(new Set(levels).size).toBe(5)

    const cells = heatMap(page, /^Bookings by room/).locator('[data-slot=heat-cell][data-print]:has([data-step])')
    await expect(cells.first()).toBeVisible()
    const seen = new Set<string>()
    const printed = await cells.all()
    const fills = await luminancesOf(printed)
    for (const [index, cell] of printed.entries()) {
      const text = cell.locator('span:not([data-slot])')
      seen.add((await cell.locator('[data-step]').getAttribute('data-step'))!)
      // The computed colour may be oklch, so a canvas turns it into the pixel it paints.
      const ink = await text.evaluate((element) => {
        const context = new OffscreenCanvas(1, 1).getContext('2d')!
        context.fillStyle = getComputedStyle(element).color
        context.fillRect(0, 0, 1, 1)
        const [r, g, b] = [...context.getImageData(0, 0, 1, 1).data].map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4))
        return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
      })
      const fill = fills[index]!
      expect((Math.max(ink, fill) + 0.05) / (Math.min(ink, fill) + 0.05), await text.textContent() ?? '').toBeGreaterThanOrEqual(4.5)
    }
    expect([...seen].sort()).toEqual(['1', '2', '3', '4', '5'])
  })

  test(`the heat cell being read has an edge in the text colour and a box inside the frame, ${mode}`, async ({ page }) => {
    await page.addInitScript((m) => localStorage.setItem('ds-mode', m), mode)
    await openPage(page, '/components/chart')
    const week = heatMap(page, /^Appointments by day and hour/)
    for (const cell of ['0,0', '6,11']) {
      await week.locator(`[data-cell="${cell}"]`).hover()
      const active = week.locator(`[data-cell="${cell}"] [data-slot=heat-active]`)
      await expect(active).toHaveCSS('border-top-width', '2px')
      const [frame, box] = [(await week.boundingBox())!, (await week.getByRole('tooltip').boundingBox())!]
      expect(box.x).toBeGreaterThanOrEqual(frame.x)
      expect(box.y).toBeGreaterThanOrEqual(frame.y)
      expect(box.x + box.width).toBeLessThanOrEqual(frame.x + frame.width)
      expect(box.y + box.height).toBeLessThanOrEqual(frame.y + frame.height)
    }
  })
}

test('over a drawing the heat cells are half see-through and a missing one is a solid patch', async ({ page }) => {
  await openPage(page, '/components/chart')
  const plan = heatMap(page, /^Where people wait/)
  await expect(plan.locator('[data-slot=heat-cell] > [data-step]').first()).toHaveCSS('opacity', '0.5')
  await expect(plan.locator('[data-slot=heat-swatch] > [data-step]').first()).toHaveCSS('opacity', '0.5')
  await expect(plan.locator('[data-slot=heat-mark]:has(line)').first()).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
  await expect(plan.locator('[data-slot=heat-mark]:has(circle)').first()).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
  const [drawing, cell] = [(await plan.locator('[data-slot=heat-drawing]').boundingBox())!, (await plan.locator('[data-cell="0,0"]').boundingBox())!]
  expect(cell.x).toBeCloseTo(drawing.x, 0)
  expect(drawing.height).toBeLessThanOrEqual(430)
  expect(drawing.width / drawing.height).toBeCloseTo(420 / 256, 1)
})

test('two heat maps stand side by side, and one above the other below 760px', async ({ page }) => {
  await openPage(page, '/components/chart')
  const names = ['This week', 'Last week'].map((name) => heatMap(page, /^Orders by weekday/).getByText(name, { exact: true }))
  const boxes = async () => [(await names[0]!.boundingBox())!, (await names[1]!.boundingBox())!] as const
  await expect(names[0]!).toBeVisible()
  const [first, second] = await boxes()
  expect(second.y).toBe(first.y)
  await page.setViewportSize({ width: 700, height: 800 })
  await expect.poll(async () => (await boxes())[1].y - (await boxes())[0].y).toBeGreaterThan(50)
})

test('at 320px the whole heat grid stays, cells 24px high, the legend steps on one line', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await openPage(page, '/components/chart')
  const rooms = heatMap(page, /^Visitors by room/)
  const cells = rooms.locator('[data-slot=heat-cell]')
  await expect(cells).toHaveCount(72)
  const [frame, last] = [(await rooms.boundingBox())!, (await cells.nth(23).boundingBox())!]
  expect(last.x + last.width).toBeLessThanOrEqual(frame.x + frame.width + 0.5)
  expect(last.height).toBe(24)
  const tops = await rooms.locator('[data-slot=heat-swatch]:has([data-step])').evaluateAll((all) => all.map((item) => item.getBoundingClientRect().top))
  expect(tops).toHaveLength(5)
  expect(new Set(tops).size).toBe(1)
})

test('at 320px no two ends of a heat legend run into each other, with thousands too', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await openPage(page, '/components/chart')
  const plan = heatMap(page, /^Where people wait/)
  await expect(plan).toBeVisible()
  const clashes = () =>
    page.locator('main [data-slot=heat-map]').evaluateAll((maps) =>
      maps.flatMap((map) => {
        const frame = map.getBoundingClientRect()
        const boxes = [...map.querySelectorAll('ul li')].map((item) => {
          const range = document.createRange()
          range.selectNodeContents(item.lastElementChild ?? item)
          return { text: item.textContent, box: range.getBoundingClientRect() }
        })
        return boxes.flatMap(({ text, box }, index) => [
          ...(box.right > frame.right + 0.5 ? [`${text} leaves the frame`] : []),
          ...boxes.slice(index + 1).filter((other) => other.box.left < box.right - 0.5 && other.box.right > box.left + 0.5 && other.box.top < box.bottom - 0.5 && other.box.bottom > box.top + 0.5).map((other) => `${text} meets ${other.text}`),
        ])
      }),
    )
  expect(await clashes()).toEqual([])
  await plan.locator('li:has([data-step]) > span:last-child').evaluateAll((all) => all.forEach((item, index) => (item.textContent = `${(index + 1) * 2},000`)))
  expect(await clashes()).toEqual([])
})

test('at 320px the box of a heat cell stays inside the frame with long names', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await openPage(page, '/components/chart')
  const rooms = heatMap(page, /^Visitors by room/)
  await expect(rooms).toBeVisible()
  for (const cell of ['0,0', '0,12', '2,23']) {
    await rooms.locator(`[data-cell="${cell}"]`).hover()
    const [frame, box] = [(await rooms.boundingBox())!, (await rooms.getByRole('tooltip').boundingBox())!]
    expect(box.x, cell).toBeGreaterThanOrEqual(frame.x)
    expect(box.x + box.width, cell).toBeLessThanOrEqual(frame.x + frame.width + 0.5)
  }
})

for (const mode of ['light', 'dark'] as const) {
  test(`the zero dot and the no-data line of a heat map stand out from the card, ${mode}`, async ({ page }) => {
    await page.addInitScript((m) => localStorage.setItem('ds-mode', m), mode)
    await openPage(page, '/components/chart')
    const gaps = heatMap(page, /^Calls with gaps/)
    for (const [part, property] of [['circle', 'fill'], ['line', 'stroke']] as const) {
      const ratio = await gaps.locator(`[data-slot=heat-cell] ${part}`).first().evaluate((element, name) => {
        const luminance = (color: string) => {
          const context = new OffscreenCanvas(1, 1).getContext('2d')!
          context.fillStyle = color
          context.fillRect(0, 0, 1, 1)
          const [r, g, b] = [...context.getImageData(0, 0, 1, 1).data].map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4))
          return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
        }
        const [ink, card] = [luminance(getComputedStyle(element).getPropertyValue(name)), luminance(getComputedStyle(document.documentElement).getPropertyValue('--surface'))]
        return (Math.max(ink, card) + 0.05) / (Math.min(ink, card) + 0.05)
      }, property)
      expect(ratio, part).toBeGreaterThanOrEqual(3)
    }
    await gaps.locator('[data-cell="1,2"]').hover()
    await expect(gaps.locator('[data-slot=heat-active]')).toHaveCSS('box-shadow', /inset/)
  })
}

test('a heat cell stops growing at 72px wide', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 900 })
  await openPage(page, '/components/chart')
  await expect(heatMap(page, /^Bookings by room/)).toBeVisible()
  const widths = await page.locator('main [data-slot=heat-cell]').evaluateAll((all) => all.map((item) => item.getBoundingClientRect().width))
  expect(Math.max(...widths)).toBeLessThanOrEqual(72.5)
})

test('in right-to-left a heat map and its legend keep left to right', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('ds-dir', 'rtl'))
  await openPage(page, '/components/chart')
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
  const week = heatMap(page, /^Appointments by day and hour/)
  const left = async (part: Locator) => (await part.boundingBox())!.x
  expect(await left(week.locator('[data-cell="0,0"]'))).toBeLessThan(await left(week.locator('[data-cell="0,1"]')))
  const steps = week.locator('[data-slot=heat-swatch] > [data-step]')
  expect(await left(steps.first())).toBeLessThan(await left(steps.last()))
})

test('in the table view of a heat map the first column stays while the rest scrolls sideways', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await openPage(page, '/components/chart')
  const chart = heatMap(page, /^Appointments by day and hour/)
  const radio = page.getByRole('radiogroup', { name: 'Appointments by day and hour view' }).getByRole('radio', { name: 'Table' })
  await expect(chart).toBeVisible()
  await radio.click()
  const table = page.getByRole('table', { name: 'Appointments by day and hour' })
  const header = table.getByRole('rowheader').first()
  const before = (await header.boundingBox())!.x
  await table.locator('..').evaluate((element) => (element.scrollLeft = 200))
  expect(await table.locator('..').evaluate((element) => element.scrollLeft)).toBeGreaterThan(0)
  expect((await header.boundingBox())!.x).toBeCloseTo(before, 0)
})

test.describe('touch', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 800 } })

  test('a finger sliding across a heat map reads each cell it reaches', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'Only Chromium can dispatch a sliding touch')
    await openPage(page, '/components/chart')
    const week = heatMap(page, /^Appointments by day and hour/)
    await week.locator('[data-cell="2,1"]').scrollIntoViewIfNeeded()
    await week.locator('[data-cell="2,1"]').scrollIntoViewIfNeeded()
    await expect(week.locator('[data-cell="2,1"]').locator('..')).toHaveCSS('touch-action', 'pan-y')
    const middle = async (cell: string) => {
      const box = (await week.locator(`[data-cell="${cell}"]`).boundingBox())!
      return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
    }
    const session = await page.context().newCDPSession(page)
    const [from, to] = [await middle('2,1'), await middle('2,6')]
    await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [from] })
    for (let step = 1; step <= 10; step++) await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: from.x + ((to.x - from.x) * step) / 10, y: from.y }] })
    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await expect(week.getByRole('tooltip')).toContainText('Wed, 14')
  })

  test('a tap reads the tapped bar and the tapped heat cell until a tap outside', async ({ page }) => {
    await openPage(page, '/components/chart')
    const tapMiddle = async (part: Locator) => {
      await part.scrollIntoViewIfNeeded()
      const box = (await part.boundingBox())!
      await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2)
    }
    const bars = heatMap(page, /^Orders by status/)
    await tapMiddle(bars.locator('[data-slot=bar-row]').first())
    await expect(bars.getByRole('tooltip')).toContainText('Paid')
    const week = heatMap(page, /^Appointments by day and hour/)
    await tapMiddle(week.locator('[data-cell="1,4"]'))
    await expect(week.getByRole('tooltip')).toHaveText('Tue, 1214')
    await expect(bars.getByRole('tooltip')).toHaveCount(0)
    await tapMiddle(page.locator('h1'))
    await expect(week.getByRole('tooltip')).toHaveCount(0)
  })
})

/** The time bar of the slider demo, its thumb and its marks by what they are. */
async function timeBar(page: Page) {
  await openPage(page, '/components/slider')
  const thumb = page.getByRole('slider', { name: 'Position', exact: true })
  const bar = page.locator('main [data-slot=slider]').filter({ has: thumb })
  // In the middle of the window, so a pointer meets the bar and not the sticky header.
  await bar.evaluate((element) => element.scrollIntoView({ block: 'center' }))
  return { thumb, bar, rail: bar.locator('[data-slot=slider-track]'), current: bar.locator('[data-slot=slider-mark][data-current]'), others: bar.locator('[data-slot=slider-mark]:not([data-current])') }
}

for (const mode of ['light', 'dark'] as const) {
  test(`slider marks sit above the rail, the current one taller and in the brand colour, ${mode}`, async ({ page }) => {
    await page.addInitScript((m) => localStorage.setItem('ds-mode', m), mode)
    const { bar, rail, current, others } = await timeBar(page)
    expect((await bar.boundingBox())!.height).toBe(24)
    const [track, tall, short] = [(await rail.boundingBox())!, (await current.boundingBox())!, (await others.last().boundingBox())!]
    expect(tall.height).toBeGreaterThan(short.height)
    for (const mark of [tall, short]) expect(mark.y + mark.height).toBeLessThanOrEqual(track.y)
    expect(tall.y).toBeGreaterThanOrEqual((await bar.boundingBox())!.y)
    const paints = (part: Locator) => part.evaluate((element) => getComputedStyle(element).backgroundColor)
    expect(await paints(current)).not.toBe(await paints(others.last()))
    // Painted, not only styled: the middle of a moment differs from the card just above it.
    const colors = await page.screenshot({ clip: { x: short.x, y: short.y - 3, width: 2, height: short.height + 3 } })
    const ends = await page.evaluate(async (data) => {
      const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob())
      const context = new OffscreenCanvas(image.width, image.height).getContext('2d')!
      context.drawImage(image, 0, 0)
      return [1, image.height - 4].map((y) => context.getImageData(image.width / 2, y, 1, 1).data.join())
    }, colors.toString('base64'))
    expect(ends[0]).not.toBe(ends[1])
  })
}

for (const mode of ['light', 'dark'] as const) {
  test(`the playing stretch is taller, and a moment inside it and an overlapping stretch still show, ${mode}`, async ({ page }) => {
    await page.addInitScript((m) => localStorage.setItem('ds-mode', m), mode)
    const { thumb, bar, rail } = await timeBar(page)
    const marks = bar.locator('[data-slot=slider-mark]')
    // The stretch that is not playing is drawn first, the playing one second; the moment at 4:35 is in both.
    const boxes = async () => [(await marks.nth(0).boundingBox())!, (await marks.nth(1).boundingBox())!, (await marks.nth(5).boundingBox())!] as const
    const apart = async () => {
      const [other, playing] = await boxes()
      expect(playing.height).toBeGreaterThan(other.height)
      const [upper, lower] = playing.y < other.y ? [playing, other] : [other, playing]
      expect(upper.y + upper.height).toBeLessThanOrEqual(lower.y - 1)
      expect(lower.y + lower.height).toBeLessThan((await rail.boundingBox())!.y)
    }
    // 3:20, playing on the lower level, the moment wholly inside it.
    for (const key of ['Shift+ArrowRight', 'Shift+ArrowRight']) await thumb.press(key)
    await expect(thumb).toHaveAttribute('aria-valuenow', '200')
    await apart()
    // Painted: between the band and the tick in it is a gap of `surface`, so the two are not one shape.
    const [, , moment] = await boxes()
    const clip = { x: Math.floor(moment.x) - 4, y: Math.floor(moment.y) + 2, width: 7, height: 1 }
    const strip = await page.screenshot({ clip })
    const gap = await marks.nth(5).evaluate(async (tick, data) => {
      const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob())
      const context = new OffscreenCanvas(image.width, image.height).getContext('2d')!
      context.drawImage(image, 0, 0)
      const painted = Array.from({ length: image.width }, (_, x) => context.getImageData(x, 0, 1, 1).data)
      context.fillStyle = getComputedStyle(tick).getPropertyValue('--color-surface')
      context.fillRect(0, 0, 1, 1)
      const surface = context.getImageData(0, 0, 1, 1).data
      const off = painted.map((pixel) => Math.max(...[0, 1, 2].map((i) => Math.abs(pixel[i]! - surface[i]!))))
      return { band: off[0]!, edge: Math.min(...off.slice(2)) }
    }, strip.toString('base64'))
    expect(gap.band).toBeGreaterThan(60)
    expect(gap.edge).toBeLessThan(gap.band / 2)
    // 4:20, inside both stretches: the later one plays, on the upper level.
    for (const key of ['Shift+ArrowRight', 'ArrowRight', 'ArrowRight']) await thumb.press(key)
    await expect(thumb).toHaveAttribute('aria-valuenow', '260')
    await apart()
  })
}

test('a drag on the time bar lands on any second, the arrows move five, and Escape puts it back', async ({ page }) => {
  const { thumb, bar } = await timeBar(page)
  const box = (await bar.boundingBox())!
  const at = (seconds: number) => ({ x: box.x + (box.width * seconds) / 526, y: box.y + box.height / 2 })
  await page.mouse.click(at(123).x, at(123).y)
  // An engine may round the pointer to a whole pixel, which is about a second here.
  const value = async () => Number(await thumb.getAttribute('aria-valuenow'))
  await expect.poll(async () => Math.abs((await value()) - 123)).toBeLessThanOrEqual(1)
  const pressed = await value()
  await expect(thumb).toHaveAttribute('aria-valuetext', `2 minutes ${pressed - 120} seconds`)
  await thumb.press('ArrowRight')
  await expect(thumb).toHaveAttribute('aria-valuenow', String(pressed + 5))
  await page.mouse.move(at(pressed + 5).x, at(pressed + 5).y)
  await page.mouse.down()
  const before = await value()
  await page.mouse.move(at(400).x, at(400).y, { steps: 4 })
  await expect.poll(async () => Math.abs((await value()) - 400)).toBeLessThanOrEqual(1)
  await page.keyboard.press('Escape')
  await page.mouse.move(at(450).x, at(450).y, { steps: 4 })
  await page.mouse.up()
  await expect(thumb).toHaveAttribute('aria-valuenow', String(before))
})

for (const [slug, trigger, role] of [['dropdown-menu', 'Playback speed', 'menu'], ['tooltip', 'Full screen', 'tooltip']] as const) {
  test(`a ${role} shows inside an element that is full screen`, async ({ page }) => {
    await openPage(page, `/components/${slug}`)
    const section = page.getByRole('region', { name: /full screen/i })
    await section.getByRole('button', { name: 'Full screen', exact: true }).click()
    await expect.poll(() => page.evaluate(() => document.fullscreenElement !== null)).toBe(true)
    const button = page.getByRole('button', { name: role === 'menu' ? trigger : 'Leave full screen', exact: true })
    if (role === 'menu') await button.click()
    // Focus opens a tooltip too, and does not depend on where an engine thinks the pointer is after the resize.
    else {
      await button.blur()
      await button.focus()
    }
    const popup = page.locator(role === 'menu' ? '[role=menu]' : '[data-slot=tooltip-content]')
    await expect(popup).toBeVisible()
    // Anything outside the full screen element is neither painted nor hit, although it counts as visible.
    await expect.poll(() => popup.evaluate((element) => document.fullscreenElement!.contains(element))).toBe(true)
    if (role === 'menu') {
      const item = page.getByRole('menuitemradio', { name: '1.5×' })
      await item.click()
      await expect(popup).toBeHidden()
    }
  })
}

test('a tooltip that has closed is gone at once, so it does not take the next Escape', async ({ page }) => {
  await openPage(page, '/components/tooltip')
  const button = page.getByRole('button', { name: 'Edit', exact: true })
  await button.focus()
  await expect(page.locator('[data-slot=tooltip-content]')).toBeVisible()
  // Read after React's own microtask and before any frame: an exit animation waits for one, which a headless engine may give seconds later.
  expect(await button.evaluate(async (element) => {
    element.blur()
    await new Promise<void>((resolve) => queueMicrotask(resolve))
    return document.querySelectorAll('[data-slot=tooltip-content]').length
  })).toBe(0)
})

test('the wide dialog is 960px, its picture 622px beside the list, and it fits a narrow window', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await openPage(page, '/components/dialog')
  await page.getByRole('button', { name: 'Open recording' }).click()
  const dialog = page.getByRole('dialog')
  const width = async (part: Locator) => Math.round((await part.boundingBox())!.width)
  await expect.poll(() => width(dialog)).toBe(960)
  expect(await width(dialog.locator('.aspect-video'))).toBe(622)
  await page.setViewportSize({ width: 390, height: 800 })
  await expect.poll(() => width(dialog)).toBe(358)
  // Below 900px the list goes under the picture, which takes the whole width.
  expect(await width(dialog.locator('.aspect-video'))).toBe(316)
})

async function player(page: Page, name = 'Setting up the reader') {
  await openPage(page, '/components/video-player')
  const root = page.getByRole('group', { name, exact: true })
  await root.scrollIntoViewIfNeeded()
  const video = root.locator('video')
  return {
    root,
    video,
    seek: root.getByRole('slider', { name: 'Position' }),
    stage: root.locator('[data-slot=video-player-stage]'),
    bar: root.locator('[data-slot=video-player-bar]'),
    button: (label: string) => root.getByRole('button', { name: label, exact: true }),
    row: (title: string) => root.getByRole('button', { name: new RegExp(title) }),
    at: () => video.evaluate((element: HTMLVideoElement) => element.currentTime),
    paused: () => video.evaluate((element: HTMLVideoElement) => element.paused),
  }
}

const rectOf = async (part: Locator) => (await part.boundingBox())!

for (const mode of ['light', 'dark'] as const) {
  test(`the video player plays a moment and marks it, the list beside the picture and the controls under it, ${mode}`, async ({ page }) => {
    await page.setViewportSize({ width: 1400, height: 900 })
    await page.addInitScript((m) => localStorage.setItem('ds-mode', m), mode)
    const { root, video, stage, bar, row, button, at, paused } = await player(page)
    await expect(root.getByText('12 s', { exact: true })).toBeVisible()
    const picture = await rectOf(stage)
    const list = await rectOf(root.getByRole('list', { name: 'Moments' }))
    expect(list.x).toBeGreaterThan(picture.x + picture.width)
    expect(Math.round(list.width)).toBe(280)
    expect(Math.abs(list.height - picture.height)).toBeLessThan(2)
    expect((await rectOf(bar)).y).toBeGreaterThan(picture.y + picture.height)
    await row('Pairing').click()
    await expect.poll(at).toBeGreaterThan(4.3)
    expect(await paused()).toBe(false)
    await button('Pause').click()
    // The next moment starts two seconds later, which a busy machine can take to press Pause.
    await video.evaluate((element: HTMLVideoElement) => { element.currentTime = 5 })
    await expect(row('Pairing')).toHaveAttribute('aria-current', 'true')
    await expect(row('Pairing')).toHaveCSS('font-weight', '600')
    await expect(row('Pairing').locator('svg')).toBeVisible()
    const fill = (name: string) => row(name).evaluate((element) => getComputedStyle(element).backgroundColor)
    await page.mouse.move(0, 0)
    expect(await fill('Pairing')).not.toBe(await fill('Unpacking'))
  })
}

test('below 900px the moments are under the video', async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 900 })
  const { root, bar } = await player(page)
  const controls = await rectOf(bar)
  expect((await rectOf(root.getByRole('list', { name: 'Moments' }))).y).toBeGreaterThanOrEqual(controls.y + controls.height)
})

test('the browser draws the caption chosen with the CC button', async ({ page }) => {
  const { video, button, row, at } = await player(page)
  await button('Turn captions on').click()
  await row('Green light').click()
  await expect.poll(at).toBeGreaterThan(6.2)
  const shown = () => video.evaluate((element: HTMLVideoElement) => [...element.textTracks].filter((track) => track.mode === 'showing').flatMap((track) => [...(track.activeCues ?? [])].map((cue) => (cue as VTTCue).text)))
  await expect.poll(shown).toEqual(['Wait for the green light.'])
  await button('Turn captions off').click()
  await expect.poll(shown).toEqual([])
})

test('the video does not move while the time bar is dragged, seeks on release, and Escape gives the drag up', async ({ page }) => {
  const { root, seek, at, button } = await player(page)
  await expect(seek).not.toHaveAttribute('data-disabled')
  const track = await rectOf(seek.locator('xpath=ancestor::*[@data-seek][1]'))
  const drag = async (to: number) => {
    await page.mouse.move(track.x + 2, track.y + track.height / 2)
    await page.mouse.down()
    await page.mouse.move(track.x + track.width * to, track.y + track.height / 2, { steps: 4 })
  }
  await drag(0.5)
  expect(await at()).toBe(0)
  await page.keyboard.press('Escape')
  await page.mouse.up()
  expect(await at()).toBe(0)
  await drag(0.5)
  await expect(root.locator('[data-slot=video-player-bubble]')).toHaveText('0:06 Green light')
  await page.mouse.move(track.x + track.width * 0.42, track.y + track.height / 2, { steps: 4 })
  await expect(root.locator('[data-slot=video-player-bubble]')).toHaveText('0:05 Pairing')
  await page.mouse.move(track.x + track.width * 0.75, track.y + track.height / 2, { steps: 4 })
  await expect(root.locator('[data-slot=video-player-bubble]')).toHaveText('0:09 Back on the stand')
  await page.mouse.move(track.x + track.width * 0.5, track.y + track.height / 2, { steps: 4 })
  await page.mouse.up()
  await expect.poll(async () => Math.abs((await at()) - 6)).toBeLessThanOrEqual(1)
  await expect(button('Play')).toBeVisible()
})

test('in full screen the controls lie over the picture, go after 3 seconds of playing, and the moments open beside it', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  const { root, stage, bar, button, row } = await player(page)
  await button('Full screen').click()
  await expect.poll(() => root.evaluate((element) => document.fullscreenElement === element)).toBe(true)
  await expect(button('Leave full screen')).toBeVisible()
  const picture = await rectOf(stage)
  const controls = await rectOf(bar)
  expect(controls.y).toBeLessThan(picture.y + picture.height)
  expect(Math.round(controls.y + controls.height)).toBe(Math.round(picture.y + picture.height))
  expect(await bar.evaluate((element) => getComputedStyle(element).backgroundColor)).not.toBe('rgba(0, 0, 0, 0)')
  await button('Moments').click()
  const list = root.getByRole('list', { name: 'Moments' })
  await expect(list).toBeVisible()
  const panel = await rectOf(root.locator('[data-slot=video-player-panel]'))
  expect(Math.round(panel.width)).toBe(280)
  // The panel ends above the bar, which keeps the whole width.
  expect(Math.round((await rectOf(bar)).width)).toBe(Math.round(picture.width))
  expect(panel.y + panel.height).toBeLessThanOrEqual((await rectOf(bar)).y + 0.5)
  await row('Reader on').click()
  await expect(list).toBeHidden()
  await expect(button('Moments')).toBeFocused()
  await page.mouse.move(0, 0)
  await expect(bar).toHaveCSS('opacity', '0')
  await page.keyboard.press('Shift')
  await expect(bar).toHaveCSS('opacity', '1')
  await button('Settings').click()
  await expect.poll(() => page.getByRole('menu').evaluate((element) => document.fullscreenElement!.contains(element))).toBe(true)
})

for (const width of [390, 320]) {
  test(`in full screen ${width}px wide the Moments panel leaves every control free and the buttons keep their size`, async ({ page }) => {
    await page.setViewportSize({ width, height: 700 })
    const { root, button } = await player(page)
    await button('Full screen').click()
    await expect(button('Leave full screen')).toBeVisible()
    const list = root.getByRole('list', { name: 'Moments' })
    await button('Moments').click()
    await expect(list).toBeVisible()
    // A trial click fails on a control that something covers.
    for (const name of ['Play', 'Turn sound off', 'Turn captions on', 'Settings', 'Leave full screen']) await button(name).click({ trial: true, timeout: 3000 })
    await button('Moments').click({ timeout: 3000 })
    await expect(list).toBeHidden()
    expect((await rectOf(button('Turn sound off'))).width).toBeGreaterThanOrEqual((await rectOf(button('Settings'))).width - 0.5)
  })
}

test('in full screen Loading stays clear of the controls', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 })
  const { root, video, bar, button } = await player(page)
  await button('Full screen').click()
  await expect(button('Leave full screen')).toBeVisible()
  await video.evaluate((element) => element.dispatchEvent(new Event('waiting')))
  const plate = root.locator('[data-slot=video-player-status][data-plate]')
  await expect(plate).toBeVisible()
  const words = await rectOf(plate)
  const controls = await rectOf(bar)
  expect(words.y + words.height <= controls.y || words.y >= controls.y + controls.height).toBe(true)
})

for (const [width, height] of [[844, 390], [390, 700]] as const) {
  test(`in full screen before Play the poster is whole and centred, ${width} by ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    const { root, button } = await player(page)
    await button('Full screen').click()
    await expect(button('Leave full screen')).toBeVisible()
    const poster = root.locator('[data-slot=video-player-poster] [data-slot=media-thumbnail]')
    await expect.poll(async () => {
      const box = await rectOf(poster)
      return [box.x >= -0.5, box.y >= -0.5, box.x + box.width <= width + 0.5, box.y + box.height <= height + 0.5, Math.abs(box.x * 2 + box.width - width) < 2, Math.abs(box.y * 2 + box.height - height) < 2]
    }).toEqual([true, true, true, true, true, true])
  })
}

test('in a Dialog it starts with the press, the first Escape only leaves full screen, and closing stops it', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await openPage(page, '/components/video-player')
  await page.getByRole('button', { name: 'Watch the clip' }).click()
  const dialog = page.getByRole('dialog')
  const video = (await dialog.locator('video').elementHandle())!
  const paused = () => video.evaluate((element) => (element as HTMLVideoElement).paused)
  await expect(dialog.getByRole('button', { name: 'Pause', exact: true })).toBeVisible()
  await expect.poll(paused).toBe(false)
  await dialog.getByRole('button', { name: 'Full screen', exact: true }).click()
  await expect.poll(() => page.evaluate(() => document.fullscreenElement !== null)).toBe(true)
  // The player hears of full screen a moment after the browser enters it, and takes Escape only from then on.
  await expect(dialog.getByRole('button', { name: 'Leave full screen', exact: true })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect.poll(() => page.evaluate(() => document.fullscreenElement !== null)).toBe(false)
  await expect(dialog).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect.poll(paused).toBe(true)
  await expect(page.getByRole('button', { name: 'Watch the clip' })).toBeFocused()
})

test('every button of the video player fits one row in a 320px card, the times at the ends of the bar', async ({ page }) => {
  const { root, seek, bar, button } = await player(page, 'In a narrow card')
  await expect(seek).not.toHaveAttribute('data-disabled')
  expect(Math.round((await rectOf(root)).width)).toBe(286)
  const buttons = await Promise.all(['Back 10 seconds', 'Play', 'Forward 10 seconds', 'Turn sound off', 'Turn captions on', 'Settings', 'Full screen'].map((name) => rectOf(button(name))))
  expect(new Set(buttons.map((box) => Math.round(box.y))).size).toBe(1)
  const edge = await rectOf(bar)
  expect(buttons.at(-1)!.x + buttons.at(-1)!.width).toBeLessThanOrEqual(edge.x + edge.width + 0.5)
  await expect(root.getByRole('slider', { name: 'Volume' })).toBeHidden()
  const track = await rectOf(seek.locator('xpath=ancestor::*[@data-seek][1]'))
  const current = await rectOf(bar.getByText('0:00', { exact: true }))
  const total = await rectOf(bar.getByText('1:15', { exact: true }))
  expect(current.x + current.width).toBeLessThanOrEqual(track.x)
  expect(total.x).toBeGreaterThanOrEqual(track.x + track.width)
  // Two lines, then cut.
  const name = root.getByText(/^Lesegerät/)
  expect((await rectOf(name)).height).toBeGreaterThan(30)
  expect((await rectOf(name)).height).toBeLessThan(50)
})

test('a tall video is whole and at most 75% of the window high', async ({ page }) => {
  await page.setViewportSize({ width: 1400, height: 800 })
  const { stage, video } = await player(page, 'A clip from a phone')
  await expect.poll(async () => Math.round((await rectOf(video)).height)).toBe(600)
  const picture = await rectOf(video)
  expect(Math.abs(picture.width / picture.height - 9 / 16)).toBeLessThan(0.01)
  const around = await rectOf(stage)
  expect(Math.abs(picture.x - around.x - (around.x + around.width - picture.x - picture.width))).toBeLessThan(2)
  await expect(video).toHaveCSS('object-fit', 'contain')
})

test('the list of dozens of moments is held once scrolled, and the page does not move', async ({ page }) => {
  await page.setViewportSize({ width: 1400, height: 900 })
  const { root, row } = await player(page, 'A long recording')
  const follow = root.getByRole('switch', { name: 'Follow the video' })
  await expect(follow).toBeChecked()
  const list = root.getByRole('list', { name: 'Moments' })
  const scrolled = () => list.evaluate((element) => element.scrollTop)
  const before = await page.evaluate(() => window.scrollY)
  await row('Check 30').evaluate((element) => (element as HTMLElement).click())
  await expect.poll(scrolled).toBeGreaterThan(500)
  expect(await page.evaluate(() => window.scrollY)).toBe(before)
  await list.hover()
  await page.mouse.wheel(0, -2000)
  await expect(follow).not.toBeChecked()
  await expect.poll(scrolled).toBe(0)
  await follow.click()
  await expect.poll(scrolled).toBeGreaterThan(500)
})

test('Loading takes the place of the length on the picture', async ({ page }) => {
  const { root, button } = await player(page, 'Waiting')
  await expect(root.getByText('12 s', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Run out of data' }).click()
  // By its slot: the list has a hidden status of its own here, "Loading the moments".
  await expect(root.locator('[data-slot=video-player-status]')).toHaveText('Loading')
  await expect(root.locator('[data-slot=media-thumbnail-plate]')).toBeHidden()
  await expect(button('Play')).toBeVisible()
})

test('a lost connection keeps the bar, and Try again goes on from the same time', async ({ page }) => {
  const { root, stage, button, row, at, paused } = await player(page, 'Waiting')
  await page.getByRole('button', { name: 'Fail the moments' }).click()
  await expect(root.getByText('The moments could not be loaded')).toBeVisible()
  await button('Forward 10 seconds').click()
  await page.getByRole('button', { name: 'Lose the connection' }).click()
  await expect(root.getByText('The connection was lost')).toBeVisible()
  await expect(root.getByRole('slider', { name: 'Position' })).toBeVisible()
  await expect(row('Reader on')).toHaveCount(0)
  await stage.getByRole('button', { name: 'Try again' }).click()
  await expect.poll(paused).toBe(false)
  expect(await at()).toBeGreaterThanOrEqual(10)
  await expect(button('Pause')).toBeFocused()
})

test('Try again while the connection is still down stays lost, and goes on from the same time once it is back', async ({ page }) => {
  const { root, video, stage, button, at, paused } = await player(page, 'Waiting')
  await expect(root.getByText('12 s', { exact: true })).toBeVisible()
  await button('Forward 10 seconds').click()
  await page.getByRole('button', { name: 'Lose the connection' }).click()
  // Drops the demo's stand-in, so the browser reports what really happens next.
  await video.evaluate((element) => delete (element as { error?: unknown }).error)
  await page.route('**/media/clip.{webm,mp4}', (route) => route.abort())
  await stage.getByRole('button', { name: 'Try again' }).click()
  await expect.poll(() => video.evaluate((element: HTMLVideoElement) => element.networkState)).toBe(3)
  await expect(root.getByText('The connection was lost')).toBeVisible()
  await expect(root.getByRole('slider', { name: 'Position' })).toBeVisible()
  await page.unroute('**/media/clip.{webm,mp4}')
  await stage.getByRole('button', { name: 'Try again' }).click()
  await expect.poll(paused).toBe(false)
  expect(await at()).toBeGreaterThanOrEqual(10)
})

test('a video that cannot be played has no bar and a plain list; one being made or removed has no controls', async ({ page }) => {
  const { root, bar, stage } = await player(page, 'Opening the till')
  await expect(root.getByText('This video cannot be played')).toBeVisible()
  await expect(bar).toHaveCount(0)
  await expect(root.getByRole('list', { name: 'Moments' }).getByRole('button')).toHaveCount(0)
  const words = await rectOf(root.getByText('This video cannot be played'))
  const picture = await rectOf(stage)
  expect(Math.abs(words.x + words.width / 2 - picture.x - picture.width / 2)).toBeLessThan(2)
  await expect(root.getByRole('button', { name: 'Try again' })).toBeVisible()
  for (const name of [/Closing the day, Still being made/, /Counting the drawer, Could not be made/, /Last year’s tour, No longer available/]) await expect(page.getByRole('group', { name })).toBeVisible()
})

test('right-to-left keeps the time and the back, play and forward buttons left to right, and mirrors the rest', async ({ page }) => {
  await page.setViewportSize({ width: 1400, height: 900 })
  const { root, seek, button } = await player(page)
  await page.evaluate(() => (document.documentElement.dir = 'rtl'))
  const x = async (name: string) => (await rectOf(button(name))).x
  expect(await x('Back 10 seconds')).toBeLessThan(await x('Play'))
  expect(await x('Play')).toBeLessThan(await x('Forward 10 seconds'))
  expect(await x('Full screen')).toBeLessThan(await x('Settings'))
  expect(await x('Settings')).toBeLessThan(await x('Turn sound off'))
  expect(await x('Turn sound off')).toBeLessThan(await x('Back 10 seconds'))
  await expect(seek).not.toHaveAttribute('data-disabled')
  await seek.press('End')
  const track = await rectOf(seek.locator('xpath=ancestor::*[@data-seek][1]'))
  await expect.poll(async () => (await rectOf(seek)).x).toBeGreaterThan(track.x + track.width / 2)
  expect((await rectOf(root.getByRole('list', { name: 'Moments' }))).x).toBeLessThan(track.x)
})

test('in full screen the caption is painted above the controls', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  const { bar, button, row, at } = await player(page)
  await button('Turn captions on').click()
  await row('Green light').click()
  await expect.poll(at).toBeGreaterThan(6.2)
  await button('Pause').click()
  await button('Full screen').click()
  await expect(button('Leave full screen')).toBeVisible()
  const top = (await rectOf(bar)).y
  // White letters in the lower half of the picture; nothing else there is white.
  const letters = async () => {
    const shot = (await page.screenshot({ clip: { x: 0, y: top / 2, width: 1280, height: top / 2 } })).toString('base64')
    return page.evaluate(async (data) => {
      const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob())
      const context = new OffscreenCanvas(image.width, image.height).getContext('2d')!
      context.drawImage(image, 0, 0)
      const pixels = context.getImageData(0, 0, image.width, image.height).data
      let white = 0
      for (let i = 0; i < pixels.length; i += 4) if (pixels[i]! > 240 && pixels[i + 1]! > 240 && pixels[i + 2]! > 240) white++
      return white
    }, shot)
  }
  await expect.poll(letters).toBeGreaterThan(500)
})

async function viewer(page: Page, picture: number, width = 1280, height = 800) {
  await page.setViewportSize({ width, height })
  await openPage(page, `/components/lightbox?picture=${picture}`)
  const root = page.getByRole('dialog')
  await expect(root).toBeVisible()
  const stage = root.locator('[data-slot=lightbox-stage]')
  const box = root.locator('[data-slot=lightbox-picture]')
  const caption = root.locator('[data-slot=lightbox-caption]')
  return { root, stage, box, caption }
}

/** A token as dark mode sets it, whatever the page's own mode. */
async function darkToken(page: Page, name: string) {
  const mode = await page.evaluate(() => {
    const root = document.documentElement
    const before = root.getAttribute('data-mode')
    root.setAttribute('data-mode', 'dark')
    return before
  })
  const color = await token(page, name)
  await page.evaluate((before) => (before ? document.documentElement.setAttribute('data-mode', before) : document.documentElement.removeAttribute('data-mode')), mode)
  return color
}

for (const mode of ['light', 'dark'] as const) {
  test(`the viewer is dark over the whole window with nothing framed, ${mode}`, async ({ page }) => {
    await page.addInitScript((m) => localStorage.setItem('ds-mode', m), mode)
    const { root, stage, box, caption } = await viewer(page, 1)
    await expect(box.locator('img')).toHaveCount(1)
    expect(await rectOf(root)).toMatchObject({ x: 0, y: 0, width: 1280, height: 800 })
    await expect(root).toHaveCSS('background-color', await darkToken(page, '--bg'))
    await expect(root).toHaveCSS('color', await darkToken(page, '--fg'))
    await expect(stage).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
    await expect(box).toHaveCSS('border-top-width', '0px')
    await expect(caption).toHaveCSS('border-top-width', '0px')
    const close = root.getByRole('button', { name: 'Close' })
    await expect(close).toHaveCSS('background-color', await darkToken(page, '--surface'))
    await expect(close).toHaveCSS('border-top-color', await darkToken(page, '--border-strong'))
    await close.hover()
    await expect(page.locator('[data-slot=tooltip-content]')).toHaveCSS('background-color', await darkToken(page, '--fg'))
  })

  test(`what the viewer and a player on its stage open is dark too, ${mode}`, async ({ page }) => {
    await page.addInitScript((m) => localStorage.setItem('ds-mode', m), mode)
    const { root } = await viewer(page, 1, 390, 760)
    await root.getByRole('button', { name: 'More', exact: true }).click()
    const menu = page.getByRole('menu')
    await expect(menu).toHaveCSS('background-color', await darkToken(page, '--surface'))
    await viewer(page, 3)
    await root.locator('[data-slot=video-player-bar]').getByRole('button', { name: 'Settings' }).click()
    await expect(menu).toHaveCSS('background-color', await darkToken(page, '--surface'))
  })

  test(`a picture that failed and a removed one are an icon with words, ${mode}`, async ({ page }) => {
    await page.addInitScript((m) => localStorage.setItem('ds-mode', m), mode)
    await openPage(page, '/components/lightbox')
    await page.getByRole('button', { name: 'A file that does not load' }).click()
    const root = page.getByRole('dialog')
    const message = root.locator('[data-slot=lightbox-message]')
    await expect(message).toContainText('Could not load this picture')
    await expect(message.locator('svg')).toHaveCSS('color', await darkToken(page, '--danger'))
    await expect(root.getByRole('button', { name: 'Retry' })).toBeVisible()
    const [around, words] = [await rectOf(root.locator('[data-slot=lightbox-stage]')), await rectOf(message)]
    expect(Math.abs(words.y - around.y - (around.y + around.height - words.y - words.height))).toBeLessThan(2)
    await viewer(page, 999)
    await expect(message).toContainText('No longer available')
    await expect(message.locator('svg')).toHaveCSS('color', await darkToken(page, '--fg-muted'))
    await expect(root.getByRole('button')).toHaveCount(1)
  })
}

for (const width of [1280, 390]) {
  test(`previous and next float at the middle of the window's two edges, ${width}px`, async ({ page }) => {
    const { root } = await viewer(page, 2, width, 760)
    const [previous, next] = [await rectOf(root.getByRole('button', { name: 'Previous' })), await rectOf(root.getByRole('button', { name: 'Next' }))]
    expect(previous.x).toBeCloseTo(8, 0)
    expect(next.x + next.width).toBeCloseTo(width - 8, 0)
    for (const arrow of [previous, next]) {
      expect(arrow.y + arrow.height / 2).toBeCloseTo(380, 0)
      expect([arrow.width, arrow.height]).toEqual([36, 36])
    }
    await expect(root.getByRole('button', { name: 'Next' })).toHaveCSS('border-top-left-radius', /^([2-9]\d|\d{3,}|[\d.]+e\+?\d+)(\.\d+)?px$/)
  })

  test(`the place is a pill in the middle above the caption, ${width}px`, async ({ page }) => {
    const { root, caption } = await viewer(page, 1, width, 760)
    const place = root.locator('[data-slot=lightbox-place]')
    await expect(place).toHaveCSS('border-top-width', '1px')
    await expect(place).toHaveCSS('background-color', await darkToken(page, '--surface'))
    const [pill, under] = [await rectOf(place), await rectOf(caption)]
    expect(pill.x + pill.width / 2).toBeCloseTo(width / 2, 0)
    expect(under.y - pill.y - pill.height).toBeGreaterThanOrEqual(0)
    expect(under.y - pill.y - pill.height).toBeLessThanOrEqual(12)
  })
}

test('a fitted picture stays clear of the top controls, the place and, when wide, the arrows', async ({ page }) => {
  for (const picture of [4, 6]) {
    const { root, box } = await viewer(page, picture)
    const [fitted, close] = [await rectOf(box), await rectOf(root.getByRole('button', { name: 'Close' }))]
    const pill = await rectOf(root.locator('[data-slot=lightbox-place]'))
    const [previous, next] = [await rectOf(root.getByRole('button', { name: 'Previous' })), await rectOf(root.getByRole('button', { name: 'Next' }))]
    expect(fitted.y).toBeGreaterThanOrEqual(close.y + close.height)
    expect(fitted.y + fitted.height).toBeLessThanOrEqual(pill.y)
    expect(fitted.x).toBeGreaterThanOrEqual(previous.x + previous.width)
    expect(fitted.x + fitted.width).toBeLessThanOrEqual(next.x)
  }
})

test('one picture has no arrows and no place', async ({ page }) => {
  await openPage(page, '/components/lightbox')
  await page.getByRole('button', { name: 'Open picture: The only picture' }).click()
  const root = page.getByRole('dialog')
  await expect(root.getByRole('button', { name: 'Close' })).toBeVisible()
  await expect(root.getByRole('button', { name: /^(Previous|Next)$/ })).toHaveCount(0)
  await expect(root.locator('[data-slot=lightbox-place]')).toHaveCount(0)
})

test('a menu in the viewer closes straight back to its button', async ({ page }) => {
  for (const [picture, name, width] of [[1, 'More', 390], [3, 'Settings', 1280]] as const) {
    const { root } = await viewer(page, picture, width, 760)
    const button = root.getByRole('button', { name, exact: true })
    await button.click()
    await expect(page.getByRole('menu')).toBeVisible()
    await page.evaluate(() => {
      const seen: string[] = []
      Object.assign(window, { seen })
      addEventListener('focusin', (event) => {
        const target = event.target as Element
        seen.push(target.getAttribute('aria-label') ?? target.getAttribute('data-slot') ?? target.tagName)
      })
    })
    await page.keyboard.press('Escape')
    await expect(button).toBeFocused()
    expect(await page.evaluate(() => (window as unknown as { seen: string[] }).seen)).toEqual([name])
  }
})

test('with a menu open, a press on an arrow only closes the menu', async ({ page }) => {
  // The player's menu is at the end side and lies over Next, so the other arrow is pressed.
  for (const [picture, name, width, arrow] of [[1, 'More', 390, 'Next'], [3, 'Settings', 1280, 'Previous']] as const) {
    const { root } = await viewer(page, picture, width, 760)
    const at = await rectOf(root.getByRole('button', { name: arrow }))
    await root.getByRole('button', { name, exact: true }).click()
    await expect(page.getByRole('menu')).toBeVisible()
    // Radix listens for a press outside one task after the menu shows.
    await page.evaluate(() => new Promise((done) => setTimeout(done)))
    await page.mouse.click(at.x + at.width / 2, at.y + at.height / 2)
    await expect(page.getByRole('menu')).toHaveCount(0)
    await expect(root.locator('[data-slot=lightbox-place]')).toHaveText(new RegExp(`^${picture} of `))
  }
})

test('a disabled arrow and an open caption are solid over the picture', async ({ page }) => {
  const { root, caption } = await viewer(page, 1, 390, 760)
  await expect(root.getByRole('button', { name: 'Previous' })).toBeDisabled()
  await expect(root.getByRole('button', { name: 'Previous' })).toHaveCSS('opacity', '1')
  await root.getByRole('button', { name: 'Show more' }).click()
  await expect(caption.locator('> div').last()).toHaveCSS('background-color', await darkToken(page, '--bg'))
})

test('at 320px the words of a failed picture stand between the arrows', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await openPage(page, '/components/lightbox')
  await page.getByRole('button', { name: 'A file that does not load' }).click()
  const root = page.getByRole('dialog')
  const text = root.locator('[data-slot=lightbox-message] p')
  // A longer translation fills the whole width it is given.
  await text.evaluate((element) => (element.textContent = 'Dieses Bild konnte leider nicht geladen werden, bitte später erneut versuchen'))
  const words = await rectOf(text)
  const [previous, next] = [await rectOf(root.getByRole('button', { name: 'Previous' })), await rectOf(root.getByRole('button', { name: 'Next' }))]
  expect(words.x).toBeGreaterThanOrEqual(previous.x + previous.width)
  expect(words.x + words.width).toBeLessThanOrEqual(next.x)
})

test('a focused player button is scrolled clear of the place', async ({ page }) => {
  const { root, stage } = await viewer(page, 3, 320, 256)
  const button = stage.locator('[data-slot=video-player-bar]').getByRole('button', { name: /sound/ })
  await button.focus()
  // WebKit can scroll to a focused part a moment after it takes the focus.
  await expect.poll(async () => {
    const [focused, pill] = [await rectOf(button), await rectOf(root.locator('[data-slot=lightbox-place]'))]
    return focused.y + focused.height - pill.y
  }).toBeLessThanOrEqual(1)
  await expect(button).toBeFocused()
})

test('a picture smaller than the stage keeps its own size', async ({ page }) => {
  const { box } = await viewer(page, 7)
  expect((await rectOf(box)).width).toBeCloseTo(160, 0)
})

test('below 480px the stage has no side padding and zoom and actions are in one menu', async ({ page }) => {
  const { root, box } = await viewer(page, 1, 390, 760)
  await expect(root.getByRole('button', { name: 'More', exact: true })).toBeVisible()
  await expect(root.getByRole('button', { name: 'Download' })).toHaveCount(0)
  await expect.poll(async () => (await rectOf(box)).width).toBeCloseTo(390, 0)
})

test('full size shows the picture at its own size, centred, and the stage scrolls both ways', async ({ page }) => {
  const { root, stage, box } = await viewer(page, 4)
  await root.getByRole('button', { name: 'Full size' }).click()
  expect((await rectOf(box)).width).toBeCloseTo(1240, -1)
  await page.setViewportSize({ width: 800, height: 600 })
  await root.getByRole('button', { name: 'Fit to screen' }).click()
  await root.getByRole('button', { name: 'Full size' }).click()
  const scroll = () => stage.evaluate((e) => [e.scrollLeft, e.scrollTop, e.scrollWidth - e.clientWidth, e.scrollHeight - e.clientHeight])
  const [left, top, across, down] = await scroll()
  expect(across).toBeGreaterThan(0)
  expect(down).toBeGreaterThan(0)
  expect(Math.abs(left! - across! / 2)).toBeLessThan(2)
  expect(Math.abs(top! - down! / 2)).toBeLessThan(2)
  await page.keyboard.press('ArrowRight')
  expect((await scroll())[0]).toBeGreaterThan(left!)
})

test('the stage at full size shows its focus ring over the picture', async ({ page, browserName }) => {
  const { root, stage } = await viewer(page, 4, 800, 500)
  await root.getByRole('button', { name: 'Full size' }).click()
  const focused = () => stage.evaluate((e) => e === document.activeElement)
  for (let i = 0; i < 8 && !(await focused()); i++) await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab')
  await expect(stage).toHaveCSS('outline-style', 'solid')
  await expect(stage).toHaveCSS('outline-offset', '-2px')
  const [ring, at] = [await darkToken(page, '--ring'), await rectOf(stage)]
  const edge = await page.screenshot({ clip: { x: at.x, y: at.y + at.height / 2, width: 1, height: 1 } })
  const bare = await page.evaluate(async ([png, color]) => {
    const paint = async (draw: (context: CanvasRenderingContext2D) => void) => {
      const context = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d')!
      context.fillStyle = '#fff'
      context.fillRect(0, 0, 1, 1)
      draw(context)
      return [...context.getImageData(0, 0, 1, 1).data]
    }
    const image = new Image()
    image.src = `data:image/png;base64,${png}`
    await image.decode()
    const [seen, wanted] = [await paint((c) => c.drawImage(image, 0, 0)), await paint((c) => ((c.fillStyle = color!), c.fillRect(0, 0, 1, 1)))]
    return Math.max(...seen.map((value, i) => Math.abs(value - wanted[i]!)))
  }, [edge.toString('base64'), ring])
  expect(bare).toBeLessThan(12)
})

test('an open caption lies over the stage, which keeps its size', async ({ page }) => {
  const { root, stage, caption } = await viewer(page, 1, 390, 760)
  const before = await rectOf(stage)
  await root.getByRole('button', { name: 'Show more' }).click()
  const open = await rectOf(caption.getByRole('button', { name: 'Show less' }).locator('..'))
  expect(await rectOf(stage)).toEqual(before)
  expect(open.y).toBeLessThan(before.y + before.height - 20)
  expect(open.height).toBeLessThanOrEqual(380)
})

test('under 400px high the caption keeps one line', async ({ page }) => {
  const { caption } = await viewer(page, 1, 320, 256)
  expect((await rectOf(caption)).height).toBeLessThan(50)
})

test('while the large file loads the small one stands at the final size', async ({ page }) => {
  await page.route('**/media/*.svg?large=*', () => {})
  const { box } = await viewer(page, 5)
  const small = box.locator('img').first()
  await expect(small).toHaveAttribute('src', '/media/square.svg')
  await expect(small).toBeVisible()
  const [picture, stretched] = [await rectOf(box), await rectOf(small)]
  expect(picture.height).toBeGreaterThan(600)
  expect(stretched.height).toBeCloseTo(picture.height, 0)
})

test('a picture not fetched yet is a spinner in the middle of the stage', async ({ page }) => {
  // The demo brings the data after 800ms; that timer never fires here.
  await page.addInitScript(() => {
    const wait = window.setTimeout.bind(window)
    window.setTimeout = ((run: TimerHandler, ms?: number) => wait(ms === 800 ? () => {} : run, ms)) as typeof window.setTimeout
  })
  const { root, stage } = await viewer(page, 25)
  const spinner = stage.locator('[data-slot=spinner]')
  await expect(spinner).toBeVisible()
  const [around, ring] = [await rectOf(stage), await rectOf(spinner)]
  expect(Math.abs(ring.x + ring.width / 2 - around.x - around.width / 2)).toBeLessThan(3)
  expect(Math.abs(ring.y + ring.height / 2 - around.y - around.height / 2)).toBeLessThan(3)
  await expect(root.getByRole('button', { name: 'Download' })).toHaveCount(0)
})

test('a video on the stage keeps its bar in view, with its list beside from 688px and else below', async ({ page }) => {
  const { root, stage } = await viewer(page, 3, 1280, 500)
  const player = stage.locator('[data-slot=video-player]')
  const video = player.locator('video')
  const list = player.locator('[data-slot=video-player-panel]')
  const bar = player.locator('[data-slot=video-player-bar]')
  const [around, picture] = [await rectOf(stage), await rectOf(video)]
  expect(picture.height).toBeLessThanOrEqual(around.height * 0.75 + 1)
  const controls = await rectOf(bar)
  expect(controls.y + controls.height).toBeLessThanOrEqual(around.y + around.height)
  expect((await rectOf(list)).x).toBeGreaterThan(controls.x + controls.width - 1)
  // Below the player's own 900px: only the viewer puts the list beside here.
  await page.setViewportSize({ width: 850, height: 500 })
  await expect.poll(async () => (await rectOf(list)).x - (await rectOf(bar)).x - (await rectOf(bar)).width).toBeGreaterThan(-1)
  await page.setViewportSize({ width: 760, height: 500 })
  await expect.poll(async () => (await rectOf(list)).y).toBeGreaterThan((await rectOf(bar)).y)
  await expect(root.getByRole('button', { name: 'Full size' })).toHaveCount(0)
})

test('an open caption beside a video lowers the stage instead of covering the player’s bar', async ({ page }) => {
  const { root, stage, caption } = await viewer(page, 3, 390, 760)
  const before = await rectOf(stage)
  await root.getByRole('button', { name: 'Show more' }).click()
  const [after, open] = [await rectOf(stage), await rectOf(caption)]
  expect(after.height).toBeLessThan(before.height - 20)
  expect(open.y).toBeGreaterThanOrEqual(after.y + after.height - 1)
  const bar = await rectOf(stage.locator('[data-slot=video-player-bar]'))
  expect(bar.y + bar.height).toBeLessThanOrEqual(after.y + after.height)
})

test('below 480px the times of a player on the stage keep off the window’s edges', async ({ page }) => {
  const { stage } = await viewer(page, 3, 320, 700)
  const bar = stage.locator('[data-slot=video-player-bar]')
  await expect.poll(async () => (await rectOf(bar.getByText('0:00', { exact: true }))).x).toBeGreaterThanOrEqual(8)
})

test('in a narrow window the pair sits beside the place under a video, clear of the player’s buttons', async ({ page }) => {
  const { root, stage } = await viewer(page, 3, 320, 640)
  const place = root.locator('[data-slot=lightbox-place]')
  const button = (name: string) => root.getByRole('button', { name, exact: true })
  await expect(root.getByRole('slider', { name: 'Position' })).not.toHaveAttribute('data-disabled')
  const spot = await place.textContent()
  // A real press on the middle of the button, whatever lies there.
  const press = async (name: string) => {
    const box = await rectOf(button(name))
    const [x, y] = [box.x + box.width / 2, box.y + box.height / 2]
    expect(await page.evaluate(([left, top]) => document.elementFromPoint(left!, top!)?.closest('button')?.getAttribute('aria-label'), [x, y])).toBe(name)
    await page.mouse.click(x, y)
  }
  for (const name of ['Back 10 seconds', 'Forward 10 seconds']) {
    await press(name)
    await expect(place).toHaveText(spot!)
  }
  await press('Full screen')
  await expect.poll(() => page.evaluate(() => document.fullscreenElement?.getAttribute('data-slot'))).toBe('video-player')
  await expect(place).toHaveText(spot!)
  await button('Leave full screen').click()
  await expect.poll(() => page.evaluate(() => document.fullscreenElement === null)).toBe(true)
  await expect(async () => {
    const [previous, pill, next, bar] = [await rectOf(button('Previous')), await rectOf(place), await rectOf(button('Next')), await rectOf(stage.locator('[data-slot=video-player-bar]'))]
    expect(previous.x + previous.width).toBeLessThanOrEqual(pill.x)
    expect(next.x).toBeGreaterThanOrEqual(pill.x + pill.width)
    for (const arrow of [previous, next]) {
      expect(Math.abs(arrow.y + arrow.height / 2 - pill.y - pill.height / 2)).toBeLessThan(8)
      expect(arrow.y).toBeGreaterThanOrEqual(bar.y + bar.height)
    }
  }).toPass()
  await page.setViewportSize({ width: 1280, height: 800 })
  await expect.poll(async () => Math.abs((await rectOf(button('Previous'))).y + (await rectOf(button('Previous'))).height / 2 - 400)).toBeLessThan(2)
  expect((await rectOf(button('Previous'))).x).toBeCloseTo(8, 0)
  const next = await rectOf(button('Next'))
  expect(next.x + next.width).toBeCloseTo(1272, 0)
})

for (const where of ['in the viewer', 'in a Dialog'] as const) {
  test(`Tab goes on from a video’s seek bar to the rest of the player ${where}`, async ({ page, browserName }) => {
    if (where === 'in the viewer') await viewer(page, 3)
    else {
      await openPage(page, '/components/video-player')
      await page.getByRole('button', { name: 'Watch the clip' }).click()
    }
    const dialog = page.getByRole('dialog')
    const position = dialog.getByRole('slider', { name: 'Position' })
    await expect(position).not.toHaveAttribute('data-disabled')
    await position.focus()
    await position.press('ArrowRight')
    const seen: string[] = []
    for (let i = 0; i < 10 && !/full screen/i.test(seen.at(-1) ?? ''); i++) {
      await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab')
      seen.push(await page.evaluate(() => document.activeElement!.getAttribute('aria-label') ?? ''))
    }
    expect(seen[0]).toBe('Back 10 seconds')
    expect(seen).toEqual(expect.arrayContaining([expect.stringMatching(/^(Play|Pause)$/), expect.stringMatching(/^Turn sound o/), 'Settings', 'Full screen']))
  })
}

test('right-to-left swaps the arrows and the top corner, with the chevrons turned', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('ds-dir', 'rtl'))
  const { root } = await viewer(page, 1)
  await page.evaluate(() => (document.documentElement.dir = 'rtl'))
  const previous = await rectOf(root.getByRole('button', { name: 'Previous' }))
  expect(previous.x).toBeGreaterThan((await rectOf(root.getByRole('button', { name: 'Next' }))).x)
  expect(previous.x).toBeGreaterThan(1200)
  expect((await rectOf(root.getByRole('button', { name: 'Close' }))).x).toBeCloseTo(8, 0)
  await expect(root.getByRole('button', { name: 'Previous' }).locator('svg')).toHaveCSS('rotate', '180deg')
  await expect(root.locator('[data-slot=lightbox-place]')).toHaveAttribute('dir', 'auto')
})

for (const [width, columns] of [[390, 2], [700, 3], [1280, 4]] as const) {
  test(`the grid of pictures has ${columns} columns in a ${width}px window`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await openPage(page, '/components/lightbox')
    const tiles = page.getByRole('link', { name: / of 240$/ })
    await expect(tiles).toHaveCount(24)
    const tops = await tiles.evaluateAll((links) => links.map((link) => link.getBoundingClientRect().top))
    expect(tops.filter((top) => Math.abs(top - tops[0]!) < 2)).toHaveLength(columns)
  })
}

const roundBox = async (part: Locator) => {
  const { x, y, width, height } = (await part.boundingBox())!
  return [x, y, width, height].map(Math.round)
}

async function openImport(page: Page, width: number, height: number) {
  await page.setViewportSize({ width, height })
  await openPage(page, '/components/dialog')
  await page.getByRole('button', { name: 'Import products' }).click()
  const dialog = page.getByRole('dialog', { name: 'Import products' })
  await expect(dialog).toBeVisible()
  return dialog
}

test('a full dialog leaves 16px of scrim and keeps its footer at the bottom, with a short body and a long one', async ({ page }) => {
  const dialog = await openImport(page, 1280, 800)
  const footer = dialog.locator('[data-slot=dialog-footer]')
  const bottom = async () => {
    const [, y, , height] = await roundBox(footer)
    return y! + height!
  }
  // 16px of scrim, the 1px border and 20px of padding.
  for (const step of ['Next', 'Import']) {
    await expect(dialog.getByRole('button', { name: step })).toBeVisible()
    await expect.poll(() => roundBox(dialog)).toEqual([16, 16, 1248, 768])
    expect(await bottom()).toBe(763)
    if (step === 'Next') await dialog.getByRole('button', { name: step }).click()
  }
})

test('a full dialog below 760px is the whole window, and its buttons stack below 480px', async ({ page }) => {
  const dialog = await openImport(page, 700, 800)
  await expect.poll(() => roundBox(dialog)).toEqual([0, 0, 700, 800])
  await expect(dialog).toHaveCSS('border-top-left-radius', '0px')
  const cancel = dialog.getByRole('button', { name: 'Cancel' })
  const next = dialog.getByRole('button', { name: 'Next' })
  expect((await roundBox(next))[1]).toBe((await roundBox(cancel))[1])
  await page.setViewportSize({ width: 400, height: 700 })
  await expect.poll(() => roundBox(dialog)).toEqual([0, 0, 400, 700])
  expect((await roundBox(next))[1]).toBeLessThan((await roundBox(cancel))[1]!)
  expect((await roundBox(next))[2]).toBe(360)
})

test('a press on the scrim of a full dialog leaves the focus in its field', async ({ page }) => {
  const dialog = await openImport(page, 1000, 700)
  const supplier = dialog.getByRole('combobox', { name: 'Supplier' })
  await supplier.focus()
  await page.mouse.click(8, 350)
  await expect(supplier).toBeFocused()
})

test('an extra wide sheet is 960px, the window less 48px when narrower, and the whole window below 760px', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await openPage(page, '/components/sheet')
  await page.getByRole('button', { name: 'Open document' }).click()
  const sheet = page.getByRole('dialog')
  for (const [width, expected] of [[1280, 960], [900, 852], [760, 712], [759, 759], [700, 700]] as const) {
    await page.setViewportSize({ width, height: 800 })
    await expect.poll(() => roundBox(sheet), `${width}px`).toEqual([width - expected, 0, expected, 800])
  }
})

for (const [name, route, opener, height] of [
  ['a full dialog', '/components/dialog', 'Import products', 240],
  ['an extra wide sheet', '/components/sheet', 'Open document', 360],
  ['a dialog of the default sizes', '/components/dialog', 'Visit notes', 320],
] as const) {
  test(`in a low window ${name} scrolls its header and footer with the body`, async ({ page }) => {
    await page.setViewportSize({ width: 640, height })
    await openPage(page, route)
    await page.getByRole('button', { name: opener }).click()
    const dialog = page.getByRole('dialog')
    const title = dialog.getByRole('heading').first()
    // The last button of the footer.
    const action = dialog.locator('[data-slot$=-footer] button').last()
    await expect(title).toBeInViewport({ ratio: 1 })
    await expect(action).not.toBeInViewport()
    await dialog.evaluate((element) => element.scrollTo(0, element.scrollHeight))
    await expect(action).toBeInViewport({ ratio: 1 })
    await expect(title).not.toBeInViewport()
  })
}

test('in a low window content wider than a dialog scrolls in the body, not the whole panel', async ({ page }) => {
  await page.setViewportSize({ width: 640, height: 320 })
  await openPage(page, '/components/dialog')
  await page.getByRole('button', { name: 'Visit notes' }).click()
  const body = page.getByRole('dialog').locator('[data-slot=dialog-body]')
  await body.evaluate((element) => element.prepend(Object.assign(document.createElement('pre'), { textContent: 'x'.repeat(300) })))
  const sideways = (part: Locator) => part.evaluate((element) => element.scrollWidth > element.clientWidth)
  expect(await sideways(body)).toBe(true)
  expect(await sideways(page.getByRole('dialog'))).toBe(false)
})

test('the next step of a full dialog shows its title in a low window', async ({ page }) => {
  const dialog = await openImport(page, 800, 400)
  await dialog.getByRole('button', { name: 'Next' }).click()
  await expect(dialog.getByRole('group', { name: 'Rows to check' })).toBeFocused()
  await expect(dialog.getByRole('heading', { name: 'Import products' })).toBeInViewport({ ratio: 1 })
})

test('a double press on Next shows the rows and does not start the import', async ({ page }) => {
  const dialog = await openImport(page, 1280, 800)
  await dialog.getByRole('button', { name: 'Next' }).dblclick()
  await expect(dialog.getByRole('group', { name: 'Rows to check' })).toBeFocused()
  await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeEnabled()
})

// Demos load one by one, so "the last on the page" is another demo until the last one has arrived.
const demoRegion = (page: Page, title: RegExp) => page.getByRole('region', { name: title })

/** The optional fields of the list demos: the trigger, its ✕ and what opens them. */
const clearableFields: [string, string, (page: Page) => Promise<unknown>, string, string][] = [
  ['combobox', '/components/combobox', async () => {}, 'Supplier', 'Clear Supplier'],
  ['select', '/components/select', async () => {}, 'Preferred doctor', 'Clear Preferred doctor'],
  ['filter in the narrow sheet', '/components/filter-bar', (page) => demoRegion(page, /Eight or more options/).getByRole('button', { name: /^Filters/ }).click(), 'Owner', 'Clear Owner'],
]

for (const [name, route, reach, field, clear] of clearableFields) {
  for (const dir of ['ltr', 'rtl']) {
    test(`the ✕ of a ${name} sits between a long value and the chevron, ${dir}`, async ({ page }) => {
      await page.addInitScript((d) => localStorage.setItem('ds-dir', d), dir)
      await page.setViewportSize({ width: 390, height: 800 })
      await openPage(page, route)
      await reach(page)
      const trigger = page.getByRole('combobox', { name: field, exact: true }).first()
      const button = page.getByRole('button', { name: clear, exact: true })
      await trigger.scrollIntoViewIfNeeded()
      await trigger.locator('span').first().evaluate((element) => (element.textContent = 'A very long name that cannot fit '.repeat(4)))
      const [value, x, chevron] = [(await trigger.locator('span').first().boundingBox())!, (await button.boundingBox())!, (await trigger.locator('svg').last().boundingBox())!]
      expect([Math.round(x.width), Math.round(x.height)]).toEqual([24, 24])
      const [first, last] = dir === 'ltr' ? [value, chevron] : [chevron, value]
      expect(first.x + first.width).toBeLessThanOrEqual(x.x)
      expect(x.x + x.width).toBeLessThanOrEqual(last.x)
      const rest = await button.evaluate((element) => getComputedStyle(element).backgroundColor)
      await button.hover()
      await expect(button).not.toHaveCSS('background-color', rest)
    })
  }
}

test('the ✕ stays in a trigger that is given a width', async ({ page }) => {
  await openPage(page, '/components/combobox')
  const trigger = page.getByRole('combobox', { name: 'Supplier', exact: true })
  await expect(trigger).toBeVisible()
  await trigger.evaluate((element) => element.classList.replace('w-full', 'w-40'))
  const box = (await trigger.boundingBox())!
  const x = (await page.getByRole('button', { name: 'Clear Supplier' }).boundingBox())!
  expect(box.width).toBe(160)
  // The ✕ follows the trigger's end, not the end of the room around the field.
  expect(x.x).toBeGreaterThan(box.x)
  expect(x.x + x.width).toBeLessThan(box.x + box.width)
})

/** Opens the server list of suppliers and stops time, so that each step of a search can be held. */
async function searchSuppliers(page: Page, ...switches: string[]) {
  await page.clock.install()
  await openPage(page, '/components/combobox')
  for (const name of switches) await page.getByRole('switch', { name }).click()
  await page.getByRole('combobox', { name: 'Supplier', exact: true }).click()
  const search = page.getByRole('combobox', { name: 'Search suppliers' })
  await expect(search).toBeFocused()
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 60_000))
  return { search, list: page.getByRole('dialog', { name: 'Search suppliers' }) }
}

const colorOf = (target: Locator) => target.evaluate((element) => getComputedStyle(element).color)
const fill = (target: Locator) => target.evaluate((element) => getComputedStyle(element).backgroundColor)

for (const mode of ['light', 'dark'] as const) {
  test(`a server list greys its old rows, says it is searching, then shows results, ${mode}`, async ({ page }) => {
    await page.addInitScript((m) => localStorage.setItem('ds-mode', m), mode)
    const { search, list } = await searchSuppliers(page)
    await expect(list.getByText('Recent', { exact: true })).toBeVisible()
    const name = (text: string) => list.getByText(text, { exact: true })
    const live = await colorOf(name('Hafen Logistik'))
    const grey = await colorOf(list.getByText('Bremen · 7 orders'))
    await search.pressSequentially('web')
    await expect.poll(() => colorOf(name('Hafen Logistik'))).toBe(grey)
    expect(grey).not.toBe(live)
    for (const row of await list.getByRole('option').all()) await expect(row).toHaveAttribute('aria-selected', 'false')

    await page.clock.runFor(600)
    const [best, blocked, use] = [list.getByRole('option', { name: /Weber/ }), list.getByRole('option', { name: /Webstuhl/ }), list.getByRole('option', { name: 'Use "web"' })]
    await expect(best).toHaveAttribute('aria-selected', 'true')
    expect(await fill(best)).not.toBe(await fill(use))
    expect(await colorOf(blocked.getByText('Webstuhl AG'))).toBe(grey)
    expect((await use.boundingBox())!.y).toBeGreaterThanOrEqual((await blocked.boundingBox())!.y + (await blocked.boundingBox())!.height)
  })
}

test('a slow search puts "Searching…" in the place of the old rows', async ({ page }) => {
  const { search, list } = await searchSuppliers(page, 'Slow answers')
  await search.pressSequentially('web')
  await page.clock.runFor(300)
  await expect(list.getByRole('option')).toHaveCount(2)
  // React starts the second wait when it has drawn the first, on its own time: one step of the clock can come too early.
  await expect(async () => {
    await page.clock.runFor(400)
    await expect(list.getByRole('status')).toHaveText('Searching…', { timeout: 500 })
  }).toPass()
  await expect(list.getByRole('option')).toHaveCount(0)
})

test('a failed search shows its words and an outlined Retry, and no empty text', async ({ page }) => {
  const { search, list } = await searchSuppliers(page, 'Search fails')
  await search.pressSequentially('web')
  await page.clock.runFor(600)
  await expect(list.getByRole('status')).toHaveText('Could not search.Retry')
  const retry = list.getByRole('button', { name: 'Retry' })
  expect(await retry.evaluate((element) => getComputedStyle(element).borderTopColor)).not.toBe('rgba(0, 0, 0, 0)')
  await expect(retry).toHaveCSS('border-top-width', '1px')
})

test('a stale picked row of a MultiSelect has a dimmed box, its "Selected" rows a live one', async ({ page }) => {
  await page.clock.install()
  await openPage(page, '/components/multi-select')
  await page.getByRole('combobox', { name: 'Suppliers', exact: true }).click()
  const list = page.getByRole('dialog', { name: 'Search suppliers' })
  const box = (name: RegExp) => list.getByRole('option', { name }).locator('span[aria-hidden]').first()
  await list.getByRole('option', { name: /Weber/ }).click()
  await expect(box(/Weber/)).toHaveCSS('opacity', '1')
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 60_000))
  await page.getByRole('combobox', { name: 'Search suppliers' }).pressSequentially('web')
  await expect(box(/Weber/)).toHaveCSS('opacity', '0.5')
  await expect(box(/Webstuhl/)).toHaveCSS('opacity', '0.5')
  await expect(list.getByRole('group', { name: 'Selected' })).toBeVisible()
  await expect(box(/Nordwind/)).toHaveCSS('opacity', '1')
})

const dateForm = (page: Page, name: string) => page.locator('main form').filter({ has: page.getByRole('textbox', { name }) })

/** The first and last painted column of a field's text, as shares of its width, the edge and padding left out. */
async function inkOf(field: Locator) {
  const shot = (await field.screenshot({ animations: 'disabled' })).toString('base64')
  return field.page().evaluate(async (data) => {
    const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob())
    const context = new OffscreenCanvas(image.width, image.height).getContext('2d')!
    context.drawImage(image, 0, 0)
    const [left, top] = [20, Math.round(image.height / 4)]
    const { data: pixels, width } = context.getImageData(left, top, image.width - 2 * left, image.height - 2 * top)
    const columns: number[] = []
    for (let i = 0; i < pixels.length; i += 4) if (Math.abs(pixels[i]! - pixels[0]!) > 40) columns.push((i / 4) % width)
    return [(left + Math.min(...columns)) / image.width, (left + Math.max(...columns)) / image.width] as const
  }, shot)
}

for (const mode of ['light', 'dark'] as const) {
  test(`a typed date is a field and a square button, the danger edge on the field alone, ${mode}`, async ({ page }) => {
    await page.addInitScript((m) => localStorage.setItem('ds-mode', m), mode)
    await openPage(page, '/components/date-picker')
    const form = dateForm(page, 'Follow-up date')
    const field = form.getByRole('textbox')
    const button = form.getByRole('button', { name: 'Open calendar' })
    await expect(field).toHaveAttribute('placeholder', 'dd/mm/yyyy')
    await expect(field).toHaveAttribute('inputmode', 'numeric')
    const [text, square] = await boxes(field, button)
    expect(square!.width).toBeCloseTo(square!.height, 0)
    expect(square!.height).toBeCloseTo(text!.height, 0)
    expect(square!.y).toBeCloseTo(text!.y, 0)
    expect(square!.x).toBeGreaterThanOrEqual(text!.x + text!.width)
    await field.fill('31/02/2027')
    await form.getByRole('button', { name: 'Book follow-up' }).click()
    await expect(field).toHaveCSS('border-top-color', await token(page, '--danger'))
    await expect(button).toHaveCSS('border-top-color', 'rgba(0, 0, 0, 0)')
  })

  test(`days outside min are faded, and so is the arrow that stops there, ${mode}`, async ({ page }) => {
    await page.addInitScript((m) => localStorage.setItem('ds-mode', m), mode)
    await openPage(page, '/components/date-picker')
    await dateForm(page, 'Follow-up date').getByRole('button', { name: 'Open calendar' }).click()
    const calendar = page.getByRole('dialog')
    const day = (name: string) => calendar.getByRole('button', { name })
    await expect(day('Sunday, January 3, 2027')).toBeDisabled()
    await expect(day('Sunday, January 3, 2027')).toHaveCSS('opacity', '0.4')
    await expect(day('Monday, January 4, 2027')).toHaveCSS('opacity', '1')
    const previous = calendar.getByRole('button', { name: /Previous Month/ })
    await expect(previous).toHaveAttribute('aria-disabled', 'true')
    await expect(previous).toHaveCSS('opacity', '0.4')
    await expect(calendar.getByRole('button', { name: /Next Month/ })).toHaveCSS('opacity', '1')
    // The popup is drawn off screen until it is placed.
    await expect(previous).toBeInViewport()
    await previous.hover({ force: true })
    await expect(previous).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
  })
}

for (const [part, slug, role, name, typed] of [
  ['date', 'date-picker', 'textbox', 'Appointment date', '24/12/2026'],
  ['time', 'time-field', 'spinbutton', 'Reminder time', '09:30'],
] as const) {
  test(`a typed ${part} in right-to-left keeps its digits left to right, at the end side`, async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('ds-dir', 'rtl'))
    await openPage(page, `/components/${slug}`)
    const field = page.getByRole(role, { name }).first()
    await field.fill(typed)
    await field.blur()
    await expect(field).toHaveCSS('direction', 'ltr')
    const [from, to] = await inkOf(field)
    expect(from).toBeGreaterThan(0.5)
    expect(to).toBeGreaterThan(0.85)
    if (part === 'date') {
      const [text, button] = await boxes(field, page.locator('main [data-slot=date-picker] button').first())
      expect(button!.x + button!.width).toBeLessThanOrEqual(text!.x)
    }
  })
}

test('a typed date in a 140px field keeps all ten characters and its button', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await openPage(page, '/components/date-picker')
  const wrapper = page.locator('main [data-slot=date-picker]').first()
  await wrapper.evaluate((element) => (element.style.width = '140px'))
  const field = wrapper.getByRole('textbox')
  await field.fill('24/12/2026')
  await field.blur()
  expect(await field.evaluate((element) => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(0)
  const [all, button] = await boxes(wrapper, wrapper.getByRole('button'))
  expect(button!.x + button!.width).toBeLessThanOrEqual(all!.x + all!.width + 0.5)
  expect(button!.width).toBeCloseTo(36, 0)
})

test('Alt+Down opens the calendar of a typed date and Escape returns to the field, digits are written out on leaving', async ({ page }) => {
  await openPage(page, '/components/date-picker')
  const field = page.getByRole('textbox', { name: 'Appointment date' }).first()
  await field.pressSequentially('24121984')
  await field.press('Tab')
  await expect(field).toHaveValue('24/12/1984')
  await field.press('Alt+ArrowDown')
  const calendar = page.getByRole('dialog', { name: 'Appointment date' })
  await expect(calendar.getByRole('button', { name: /December 24, 1984/ })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(calendar).toBeHidden()
  await expect(field).toBeFocused()
  await field.press('Alt+ArrowDown')
  await expect(calendar.getByRole('button', { name: /December 24, 1984/ })).toBeFocused()
  // A popup is placed a frame after it mounts, and hears presses outside only from then on.
  await expect(calendar).toBeInViewport()
  await page.mouse.click(2, 300)
  await expect(calendar).toBeHidden()
  await expect(field).toBeFocused()
})

test('the opening hours sit side by side, each error under its own field', async ({ page }) => {
  await openPage(page, '/components/time-field')
  const from = page.getByRole('spinbutton', { name: 'From' })
  const to = page.getByRole('spinbutton', { name: 'To' })
  await expect(page.getByRole('spinbutton', { name: 'Reminder time' })).toHaveAttribute('placeholder', 'hh:mm')
  await expect(from).toHaveValue('08:00')
  await from.fill('5')
  await to.fill('late')
  await page.getByRole('button', { name: 'Save hours' }).click()
  const [a, b, below, beside] = await boxes(from, to, page.getByText('Choose a time from 06:00 to 22:00.'), page.getByText('Enter a time like 18:00.'))
  expect(a!.y).toBeCloseTo(b!.y, 0)
  expect(a!.x + a!.width).toBeLessThan(b!.x)
  expect(below!.y).toBeGreaterThan(a!.y + a!.height)
  expect(below!.x + below!.width).toBeLessThanOrEqual(a!.x + a!.width + 0.5)
  expect(beside!.x).toBeGreaterThanOrEqual(b!.x)
  for (const field of [from, to]) await expect(field).toHaveCSS('border-top-color', await token(page, '--danger'))
})

test('the shortcut stays on one line beside a long placeholder in the palette trigger', async ({ page }) => {
  // Off a Mac the hint is "Ctrl K", which has a space to break at.
  await page.addInitScript(() => Object.defineProperty(navigator, 'platform', { get: () => 'Win32' }))
  await openPage(page, '/components/command-palette')
  const trigger = page.getByRole('button', { name: /^Search, then see the failed records/ })
  const hint = trigger.locator('kbd')
  await expect(hint).toHaveText('Ctrl K')
  expect(await hint.evaluate((element) => {
    const range = document.createRange()
    range.selectNodeContents(element)
    return range.getClientRects().length
  })).toBe(1)
  const [button, box] = await boxes(trigger, hint)
  expect(box!.x + box!.width).toBeLessThanOrEqual(button!.x + button!.width)
})

test('a link in a selected row takes the text colour of that fill, and keeps its own in the other rows', async ({ page }) => {
  await openPage(page, '/components/table')
  const table = page.getByRole('region', { name: 'Open referral' })
  await expect(table.getByRole('link', { name: 'Ana Weber' })).toHaveCSS('color', await token(page, '--primary-soft-fg'))
  await expect(table.getByRole('link', { name: 'Jonas Keller' })).toHaveCSS('color', await token(page, '--primary'))
})

test('the checkbox that selects all rows stands above the ones it selects', async ({ page }) => {
  await openPage(page, '/components/table')
  const table = page.getByRole('region', { name: 'Appointments' }).first()
  const [all, one] = await boxes(table.getByRole('checkbox', { name: 'Select all rows' }), table.getByRole('checkbox', { name: 'Select Ana Weber' }))
  expect(all!.x).toBeCloseTo(one!.x, 0)
})

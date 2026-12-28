import { expect, test, type Locator, type Page } from '@playwright/test'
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
  await page.goto('/components/media-thumbnail')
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
  await page.goto('/components/meter')
  await expect(page.getByText('Loading demo…')).toHaveCount(0)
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
  await page.goto('/components/top-nav')
  await expect(page.getByText('Loading demo…')).toHaveCount(0)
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
  await page.goto('/components/bottom-nav')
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

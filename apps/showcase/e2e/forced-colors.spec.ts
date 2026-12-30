import { expect, test, type Locator, type Page } from '@playwright/test'
import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import { openPage } from './open-page'

// Forced colors (Windows contrast themes): each assertion names the system colour that must carry the state.
// Emulation gives one light and one dark palette; a real theme is checked by a person.

// Chromium's button colours equal Canvas and CanvasText; Firefox's do not.
type Palette = Record<'Canvas' | 'CanvasText' | 'Highlight' | 'HighlightText' | 'GrayText' | 'ButtonFace' | 'ButtonBorder', string>

/** Opens a page and reads the system colours from a sentinel, proving the palette is applied. */
async function open(page: Page, route: string): Promise<Palette> {
  await page.goto(route)
  await page.locator('h1').first().waitFor()
  await page.waitForLoadState('networkidle')
  // Demos load lazily. On a slow machine the network can go idle before they are requested, and a demo that mounts
  // late moves the parts below it after their boxes were read.
  await expect(page.getByText('Loading demo…')).toHaveCount(0)
  return palette(page)
}

async function palette(page: Page): Promise<Palette> {
  const colors = await page.evaluate(() => {
    // A new element per colour: a reused one would report a transition from the previous value.
    const read = (name: string) => {
      const probe = document.body.appendChild(document.createElement('div'))
      probe.style.backgroundColor = name
      const value = getComputedStyle(probe).backgroundColor
      probe.remove()
      return value
    }
    const result = Object.fromEntries(['Canvas', 'CanvasText', 'Highlight', 'HighlightText', 'GrayText', 'ButtonFace', 'ButtonBorder'].map((name) => [name, read(name)]))
    return { forced: matchMedia('(forced-colors: active)').matches, ...result }
  })
  expect(colors.forced).toBe(true)
  expect(colors.Canvas).not.toBe(colors.CanvasText)
  expect(colors.Highlight).not.toBe(colors.Canvas)
  return colors as unknown as Palette
}

const css = (target: Locator, property: string, pseudo?: string) =>
  target.evaluate((element, [p, ps]) => getComputedStyle(element, ps || null).getPropertyValue(p!), [property, pseudo ?? ''])

const background = (target: Locator, pseudo?: string) => css(target, 'background-color', pseudo)

async function expectOutline(target: Locator, color: string) {
  await expect.poll(() => css(target, 'outline-style')).toBe('solid')
  await expect.poll(() => css(target, 'outline-color')).toBe(color)
}

/** The painted pixel at a viewport point, for marks that computed style reports even when nothing is drawn. */
async function pixel(page: Page, x: number, y: number) {
  const shot = (await page.screenshot({ clip: { x, y, width: 1, height: 1 }, animations: 'disabled' })).toString('base64')
  return page.evaluate(async (data) => {
    const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob())
    const context = new OffscreenCanvas(1, 1).getContext('2d')!
    context.drawImage(image, 0, 0)
    return Array.from(context.getImageData(0, 0, 1, 1).data.slice(0, 3))
  }, shot)
}

/** A system colour as it lands on screen: it may be translucent, so blend it over Canvas. */
async function onCanvas(page: Page, color: string) {
  const { Canvas } = await palette(page)
  return page.evaluate(([canvas, over]) => {
    const context = new OffscreenCanvas(1, 1).getContext('2d')!
    for (const fill of [canvas!, over!]) {
      context.fillStyle = fill
      context.fillRect(0, 0, 1, 1)
    }
    return Array.from(context.getImageData(0, 0, 1, 1).data.slice(0, 3))
  }, [Canvas, color])
}

const distance = (a: number[], b: number[]) => Math.max(...a.map((value, i) => Math.abs(value - b[i]!)))

/** How far a 1px line is from `ink`. A line at a fractional position lands on either of two pixels. */
async function lineDistance(page: Page, x: number, y: number, ink: number[], across: 'x' | 'y' = 'y') {
  const next = across === 'x' ? await pixel(page, Math.floor(x) + 1, y) : await pixel(page, x, Math.floor(y) + 1)
  const first = across === 'x' ? await pixel(page, Math.floor(x), y) : await pixel(page, x, Math.floor(y))
  return Math.min(distance(first, ink), distance(next, ink))
}

async function boxInView(target: Locator) {
  await target.evaluate((element) => element.scrollIntoView({ block: 'center', inline: 'nearest' }))
  return (await target.boundingBox())!
}

/** The pixel at the centre of a radio dot, and the one inside the ring beside it. */
async function radioPixels(page: Page, item: Locator) {
  const box = await boxInView(item)
  const y = box.y + box.height / 2
  return { dot: await pixel(page, box.x + box.width / 2, y), beside: await pixel(page, box.x + 2, y) }
}

/** Puts keyboard focus on a part: a key press first, so a programmatic focus counts as focus-visible. */
async function focusByKeyboard(page: Page, target: Locator) {
  await page.keyboard.press('Shift')
  await target.focus()
}

/** Samples the painted pixels just inside each edge of a part, where computed styles cannot see clipping or cover. */
async function edgesPainted(page: Page, target: Locator, color: string, tolerance = 12) {
  await target.evaluate((element) => element.scrollIntoView({ block: 'center', inline: 'nearest' }))
  // An element screenshot rounds a fractional box outwards; a clip rounds it down and loses the last column.
  const shot = (await target.screenshot({ animations: 'disabled' })).toString('base64')
  return page.evaluate(
    async ([data, expected, limit]) => {
      const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob())
      const canvas = new OffscreenCanvas(image.width, image.height)
      const context = canvas.getContext('2d')!
      const system = (name: string) => {
        const probe = document.body.appendChild(document.createElement('div'))
        probe.style.backgroundColor = name
        const value = getComputedStyle(probe).backgroundColor
        probe.remove()
        return value
      }
      const blended = (under: string) => {
        context.fillStyle = under
        context.fillRect(0, 0, 1, 1)
        context.fillStyle = expected!
        context.fillRect(0, 0, 1, 1)
        return context.getImageData(0, 0, 1, 1).data
      }
      // A system colour may be translucent: compare with it blended over Canvas, over a painted border, or over itself.
      const onCanvas = blended(system('Canvas'))
      const wanted = [onCanvas, blended(system('CanvasText')), blended(`rgb(${onCanvas[0]}, ${onCanvas[1]}, ${onCanvas[2]})`)]
      context.drawImage(image, 0, 0)
      const near = (x: number, y: number) => {
        const got = context.getImageData(x, y, 1, 1).data
        return wanted.some((want) => [0, 1, 2].every((i) => Math.abs(got[i]! - want[i]!) <= Number(limit)))
      }
      const w = image.width
      const h = image.height
      const strip = (point: (depth: number) => [number, number]) => [0, 1, 2].some((depth) => near(...point(depth)))
      const midX = Math.floor(w / 2)
      const midY = Math.floor(h / 2)
      return {
        top: strip((d) => [midX, d]),
        bottom: strip((d) => [midX, h - 1 - d]),
        left: strip((d) => [d, midY]),
        right: strip((d) => [w - 1 - d, midY]),
      }
    },
    [shot, color, String(tolerance)],
  )
}

const allEdges = { top: true, bottom: true, left: true, right: true }

/** A selected control with its label inside the fill. */
async function expectSelected(target: Locator, colors: Palette, shadow = 'none') {
  await expect.poll(() => background(target)).toBe(colors.Highlight)
  await expect.poll(() => css(target, 'color')).toBe(colors.HighlightText)
  expect(await css(target, 'forced-color-adjust')).toBe('none')
  expect(await css(target, 'border-top-color')).toBe(colors.Highlight)
  expect(await css(target, 'box-shadow')).toBe(shadow)
  expect(await css(target, 'background-image')).toBe('none')
}

/** Shares of a part's pixels painted as its fill and as its label: a text plate behind the label would eat the fill. */
async function painted(page: Page, target: Locator, fill: string, text: string) {
  const clip = await boxInView(target)
  const shoot = async () => (await page.screenshot({ clip, animations: 'disabled' })).toString('base64')
  const shot = await shoot()
  // The label is what goes away when its colour does; corners and dots in the same colour stay.
  await target.evaluate((element) => (element as HTMLElement).style.setProperty('color', 'transparent'))
  const bare = await shoot()
  await target.evaluate((element) => (element as HTMLElement).style.removeProperty('color'))
  const wanted = [await onCanvas(page, fill), await onCanvas(page, text)]
  return page.evaluate(
    async ([shots, colors]) => {
      const [pixels, without] = await Promise.all(
        (shots as string[]).map(async (data) => {
          const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob())
          const context = new OffscreenCanvas(image.width, image.height).getContext('2d')!
          context.drawImage(image, 0, 0)
          return context.getImageData(0, 0, image.width, image.height).data
        }),
      )
      const near = (data: Uint8ClampedArray, i: number, color: number[]) => color.every((value, c) => Math.abs(data[i + c]! - value) <= 40)
      const [fill, text] = colors as number[][]
      let filled = 0
      let label = 0
      for (let i = 0; i < pixels!.length; i += 4) {
        if (near(pixels!, i, fill!)) filled++
        if (near(pixels!, i, text!) && [0, 1, 2].some((c) => Math.abs(pixels![i + c]! - without![i + c]!) > 40)) label++
      }
      return { fill: filled / (pixels!.length / 4), text: label / (pixels!.length / 4) }
    },
    [[shot, bare], wanted] as const,
  )
}

async function expectLabelOnFill(page: Page, target: Locator, colors: Palette) {
  const shares = await painted(page, target, colors.Highlight, colors.HighlightText)
  expect(shares.fill).toBeGreaterThan(0.6)
  // A thin day number covers under 2% of its cell; a label lost in the fill would cover none.
  expect(shares.text).toBeGreaterThan(0.01)
}

/** Disabled and selected: the browser's GrayText label returns, inside a GrayText edge. */
async function expectDisabledSelected(page: Page, target: Locator, colors: Palette, offset = '-1px') {
  await expect.poll(() => css(target, 'outline-color')).toBe(colors.GrayText)
  expect(await css(target, 'outline-style')).toBe('solid')
  expect(await css(target, 'outline-width')).toBe('1px')
  expect(await css(target, 'outline-offset')).toBe(offset)
  expect(await css(target, 'forced-color-adjust')).toBe('auto')
  expect(await background(target)).not.toBe(colors.Highlight)
  expect(await css(target, 'color')).toBe(colors.GrayText)
  expect(await css(target, 'opacity')).toBe('1')
}

/** The x of a point `offset` px in from the start edge of a part, whichever side that is. */
async function fromStart(part: Locator, offset: number) {
  const box = await boxInView(part)
  return (await css(part, 'direction')) === 'rtl' ? box.x + box.width - offset : box.x + offset
}

/** The showcase reads its direction from storage, and sets it on `<html>` and on the DirectionProvider. */
const rightToLeft = (page: Page) => page.addInitScript(() => localStorage.setItem('ds-dir', 'rtl'))

/** A current or selected row: a Highlight bar at the start, and no fill to cover the neighbours' focus outlines. */
async function expectBar(page: Page, row: Locator, colors: Palette, holder = row) {
  await expect.poll(() => background(holder, '::before')).toBe(colors.Highlight)
  expect(await css(holder, 'width', '::before')).toBe('4px')
  // Forced, a transparent fill keeps the Canvas channels and its zero alpha.
  expect(await background(row)).toMatch(/^rgba\(.*, 0\)$/)
  const x = await fromStart(holder, 2)
  const box = await boxInView(holder)
  expect(distance(await pixel(page, x, box.y + box.height / 2), await onCanvas(page, colors.Highlight))).toBeLessThanOrEqual(12)
}

async function expectNoBar(page: Page, holder: Locator, colors: Palette) {
  expect(await background(holder, '::before')).not.toBe(colors.Highlight)
  // A bar whose holder lost `position: relative` runs beside every row, not only its own.
  const x = await fromStart(holder, 2)
  const box = await boxInView(holder)
  expect(distance(await pixel(page, x, box.y + box.height / 2), await onCanvas(page, colors.Highlight))).toBeGreaterThan(12)
}

/** The highlighted option of an open list: the focus outline, inside the row, on all four edges. */
async function expectHighlighted(page: Page, option: Locator, colors: Palette) {
  // A popup is placed a frame after it mounts.
  await expect(option).toBeInViewport()
  await expectOutline(option, colors.Highlight)
  expect(await css(option, 'outline-width')).toBe('2px')
  expect(await css(option, 'outline-offset')).toBe('-2px')
  expect(await edgesPainted(page, option, colors.Highlight)).toEqual(allEdges)
}

/** A bar: a CanvasText edge drawn inside the rail, and a CanvasText fill. Sampled along its middle and top edge. */
async function expectBarFill(page: Page, rail: Locator, fill: Locator, colors: Palette) {
  await expectOutline(rail, colors.CanvasText)
  expect(await css(rail, 'outline-width')).toBe('1px')
  expect(await css(rail, 'outline-offset')).toBe('-1px')
  await expect.poll(() => background(fill)).toBe(colors.CanvasText)
  const ink = await onCanvas(page, colors.CanvasText)
  const box = await boxInView(rail)
  const filled = (await fill.boundingBox())!
  const y = Math.floor(box.y + box.height / 2)
  expect(await lineDistance(page, box.x + box.width / 2, box.y, ink), 'rail edge').toBeLessThanOrEqual(12)
  // An empty bar has its fill outside the rail, and a full one leaves no rail to see.
  const left = Math.max(box.x, filled.x)
  const right = Math.min(box.x + box.width, filled.x + filled.width)
  if (right - left > 4) expect(distance(await pixel(page, (left + right) / 2, y), ink), 'fill').toBeLessThanOrEqual(12)
  const gap = filled.x - box.x > box.x + box.width - (filled.x + filled.width) ? (box.x + Math.min(filled.x, box.x + box.width)) / 2 : (Math.max(filled.x + filled.width, box.x) + box.x + box.width) / 2
  if (box.width - Math.max(0, right - left) > 4) expect(distance(await pixel(page, gap, y), await onCanvas(page, colors.Canvas)), 'rest of the rail').toBeLessThanOrEqual(12)
}

/** A spinner keeps a gap: its end side is Canvas and the others are the ring colour. */
async function expectSpinnerGap(spinner: Locator, colors: Palette) {
  await expect.poll(() => css(spinner, 'border-inline-end-color')).toBe(colors.Canvas)
  expect(await css(spinner, 'border-top-color')).toBe(await css(spinner, 'color'))
}

/** A 1px edge drawn inside a part, so it takes no space and a clipping parent cannot cut it. */
async function expectEdge(page: Page, target: Locator, color: string) {
  await expectOutline(target, color)
  expect(await css(target, 'outline-width')).toBe('1px')
  expect(await css(target, 'outline-offset')).toBe('-1px')
  // A 1px edge on a curve or a fractional position is antialiased, so a pixel counts when it is nearer the colour than Canvas.
  const half = Math.floor(distance(await onCanvas(page, color), await onCanvas(page, (await palette(page)).Canvas)) / 2)
  expect(await edgesPainted(page, target, color, half)).toEqual(allEdges)
}

/** A line: a part 1px thick, painted by its fill alone. */
async function expectLine(page: Page, target: Locator, color: string) {
  expect(await background(target)).toBe(color)
  const box = await boxInView(target)
  const x = box.width > box.height ? box.x + box.width / 2 : box.x
  const y = box.width > box.height ? box.y : box.y + box.height / 2
  expect(await lineDistance(page, x, y, await onCanvas(page, color), box.width > box.height ? 'y' : 'x')).toBeLessThanOrEqual(12)
}

/** "Not available": GrayText, from the part itself. */
async function expectUnavailable(target: Locator, colors: Palette) {
  await expect.poll(() => css(target, 'color')).toBe(colors.GrayText)
}

for (const scheme of ['light', 'dark'] as const) {
  test.describe(`forced colors, ${scheme} palette`, () => {
    test.use({ colorScheme: scheme, contextOptions: { forcedColors: 'active', reducedMotion: 'reduce' } })

    test('the chosen radio has a Highlight dot inside a Canvas ring', async ({ page }) => {
      const colors = await open(page, '/components/radio-group')
      const dot = (name: RegExp) => page.getByRole('radio', { name }).locator('[data-slot=radio-group-indicator]')
      expect(await background(dot(/^Clinic visit$/))).toBe(colors.Highlight)
      const painted = await radioPixels(page, page.getByRole('radio', { name: /^Clinic visit$/ }))
      expect(distance(painted.dot, await onCanvas(page, colors.Highlight))).toBeLessThanOrEqual(12)
      expect(distance(painted.beside, await onCanvas(page, colors.ButtonFace))).toBeLessThanOrEqual(12)
      await expect(dot(/^Video call$/)).toHaveCount(0)
    })

    test('a disabled chosen radio has a GrayText dot', async ({ page }) => {
      const colors = await open(page, '/components/radio-group')
      const dot = page.getByRole('radio', { name: 'Video call, locked' }).locator('[data-slot=radio-group-indicator]')
      expect(await background(dot)).toBe(colors.GrayText)
      const painted = await radioPixels(page, page.getByRole('radio', { name: 'Video call, locked' }))
      expect(distance(painted.dot, painted.beside)).toBeGreaterThan(40)
    })

    test('a switch shows its state by track and thumb', async ({ page, browserName }) => {
      const colors = await open(page, '/components/switch')
      const parts = (name: string) => {
        // The wrapping label tells a demo switch from the playground's switch of the same name.
        const track = page.locator('main label').filter({ hasText: new RegExp(`^\\s*${name}$`) }).getByRole('switch')
        return [track, track.locator('[data-slot=switch-thumb]')] as const
      }
      const [off, offThumb] = parts('Off')
      expect(await background(off)).toBe(colors.ButtonFace)
      expect(await background(offThumb)).toBe(colors.CanvasText)
      const [on, onThumb] = parts('On')
      expect(await background(on)).toBe(colors.Highlight)
      expect(await css(on, 'border-top-color')).toBe(colors.Highlight)
      expect(await background(onThumb)).toBe(colors.HighlightText)
      const [disabledOn, disabledOnThumb] = parts('Disabled on')
      expect(await background(disabledOn)).toBe(colors.GrayText)
      expect(await css(disabledOn, 'border-top-color')).toBe(colors.GrayText)
      expect(await background(disabledOnThumb)).toBe(colors.Canvas)
      const [disabledOff, disabledOffThumb] = parts('Disabled off')
      // Firefox halves the alpha of a disabled button's face.
      expect(await background(disabledOff)).toBe(browserName === 'firefox' ? colors.ButtonFace.replace('rgb(', 'rgba(').replace(')', ', 0.5)') : colors.ButtonFace)
      expect(await background(disabledOffThumb)).toBe(colors.GrayText)
    })

    test('a saving switch keeps its spinner visible on the thumb', async ({ page }) => {
      const colors = await open(page, '/components/switch')
      for (const [name, color] of [['Saving off', colors.Canvas], ['Saving on', colors.Highlight]] as const) {
        const thumb = page.getByRole('switch', { name }).locator('[data-slot=switch-thumb]')
        const spinner = thumb.locator('[data-slot=spinner]')
        await expect(spinner).toBeVisible()
        expect(await css(spinner, 'border-top-color'), name).toBe(color)
        expect(await background(thumb), name).not.toBe(color)
      }
    })

    test('a switch in a setting row shows its state', async ({ page }) => {
      const colors = await open(page, '/components/setting-row')
      const track = page.getByRole('switch', { name: 'Appointment reminders' })
      expect(await background(track)).toBe(colors.Highlight)
      expect(await background(track.locator('[data-slot=switch-thumb]'))).toBe(colors.HighlightText)
    })

    test('an unread notification has a CanvasText dot', async ({ page }) => {
      const colors = await open(page, '/components/notification-center')
      await page.getByRole('button', { name: 'Notifications, 3 unread' }).click()
      const items = page.getByRole('dialog').locator('[data-slot=notification-item]')
      expect(await background(items.first().locator('[data-slot=notification-dot]'))).toBe(colors.CanvasText)
      expect(await background(items.last().locator('[data-slot=notification-dot]'))).not.toBe(colors.CanvasText)
      expect(await background(page.getByRole('dialog'))).toBe(colors.Canvas)
    })

    test('today has a CanvasText dot', async ({ page }) => {
      await page.clock.setFixedTime(new Date(2026, 10, 10, 12))
      const colors = await open(page, '/components/calendar')
      const today = page.getByRole('button', { name: /^Today, Tuesday, November 10, 2026/ }).first()
      expect(await background(today, '::after')).toBe(colors.CanvasText)
      const box = await boxInView(today)
      // The dot is 4px wide, 4px above the bottom edge.
      const x = box.x + box.width / 2
      const y = box.y + box.height - 6
      expect(distance(await pixel(page, x, y), await onCanvas(page, colors.CanvasText))).toBeLessThanOrEqual(12)
      expect(distance(await pixel(page, x - 8, y), await onCanvas(page, colors.Canvas))).toBeLessThanOrEqual(12)
    })

    test('the drop zone with keyboard focus has a Highlight outline', async ({ page }) => {
      const colors = await open(page, '/components/file-upload')
      const input = page.locator('main input[type=file]').first()
      await focusByKeyboard(page, input)
      await expectOutline(page.locator('main label:has(input[type=file])').first(), colors.Highlight)
    })

    test('a calendar dropdown with keyboard focus has a Highlight outline', async ({ page }) => {
      const colors = await open(page, '/components/date-picker')
      await page.locator('main form').filter({ has: page.getByRole('textbox', { name: 'Date of birth' }) }).getByRole('button', { name: 'Open calendar' }).press('Enter')
      const month = page.getByRole('combobox', { name: 'Choose the Month' })
      await focusByKeyboard(page, month)
      await expectOutline(month.locator('..'), colors.Highlight)
    })

    test('an open select keeps a Highlight outline on its trigger', async ({ page }) => {
      const colors = await open(page, '/components/select')
      const trigger = page.getByRole('combobox').first()
      const element = (await trigger.elementHandle())!
      await trigger.click()
      await expect(page.getByRole('listbox')).toBeVisible()
      expect(await element.evaluate((node) => [getComputedStyle(node).outlineStyle, getComputedStyle(node).outlineColor])).toEqual(['solid', colors.Highlight])
    })

    test('an open picker drops the trigger outline once a day inside shows keyboard focus', async ({ page }) => {
      const colors = await open(page, '/components/date-picker')
      const trigger = page.getByRole('combobox', { name: 'Next free vaccination day' })
      const element = (await trigger.elementHandle())!
      const outline = () => element.evaluate((node) => [getComputedStyle(node).outlineStyle, getComputedStyle(node).outlineColor])
      await trigger.click()
      await expect(page.getByRole('dialog')).toBeVisible()
      await expect.poll(outline).toEqual(['solid', colors.Highlight])
      await page.keyboard.press('Escape')
      await expect(page.getByRole('dialog')).toBeHidden()
      // Afresh: after a click Firefox does not show focus-visible on the day the popup focuses.
      await open(page, '/components/date-picker')
      await trigger.press('Enter')
      await expect(page.getByRole('dialog')).toBeVisible()
      const fresh = (await trigger.elementHandle())!
      await expect.poll(() => fresh.evaluate((node) => getComputedStyle(node).outlineStyle)).toBe('none')
    })

    test('a focused tab shows its outline on all four edges', async ({ page }) => {
      const colors = await open(page, '/components/tabs')
      const tab = page.getByRole('tab', { name: 'Visits' })
      await focusByKeyboard(page, tab)
      expect(await edgesPainted(page, tab, colors.Highlight)).toEqual(allEdges)
    })

    test('a focused accordion title shows its outline on all four edges', async ({ page }) => {
      const colors = await open(page, '/components/accordion')
      const title = page.locator('main [data-slot=accordion-trigger]').first()
      await focusByKeyboard(page, title)
      expect(await edgesPainted(page, title, colors.Highlight)).toEqual(allEdges)
    })

    test('a focused tree row shows its outline on all four edges', async ({ page }) => {
      const colors = await open(page, '/components/tree-view')
      const item = page.getByRole('tree', { name: 'Folders' }).first().getByRole('treeitem', { name: 'Letters' })
      await focusByKeyboard(page, item)
      expect(await edgesPainted(page, item, colors.Highlight)).toEqual(allEdges)
    })

    test('a focused side nav item shows its outline on all four edges', async ({ page }) => {
      const colors = await open(page, '/components/app-shell')
      const item = page.locator('[data-slot=side-nav-item]', { hasText: 'Settings' }).first()
      await focusByKeyboard(page, item)
      expect(await edgesPainted(page, item, colors.Highlight)).toEqual(allEdges)
    })

    test('the chosen segment is filled, keeps its label and shows focus', async ({ page }) => {
      const colors = await open(page, '/components/segmented-control')
      const group = page.getByRole('radiogroup', { name: 'Calendar view', exact: true }).first()
      const week = group.getByRole('radio', { name: 'Week' })
      await expectSelected(week, colors)
      await expectLabelOnFill(page, week, colors)
      // The fill is on the item; the sliding thumb behind it is not painted.
      expect(await background(page.locator('[data-slot=segmented-control-thumb]').first())).toBe(colors.Canvas)
      expect(await background(group.getByRole('radio', { name: 'Day' }))).not.toBe(colors.Highlight)
      await focusByKeyboard(page, week)
      await expectOutline(week, colors.Highlight)
      await expectSelected(week, colors)
    })

    test('a disabled chosen segment has a GrayText edge', async ({ page }) => {
      const colors = await open(page, '/components/segmented-control')
      const group = page.getByRole('radiogroup', { name: 'Calendar view, locked' })
      await expectDisabledSelected(page, group.getByRole('radio', { name: 'Week' }), colors)
      expect(await css(group.getByRole('radio', { name: 'Day' }), 'outline-style')).toBe('none')
    })

    test('a pressed toggle is filled, keeps its label and shows focus', async ({ page }) => {
      const colors = await open(page, '/components/toggle-group')
      const group = page.getByRole('toolbar', { name: 'Opening days', exact: true }).first()
      const mon = group.getByRole('button', { name: 'Mon' })
      await expectSelected(mon, colors)
      await expectLabelOnFill(page, mon, colors)
      expect(await background(group.getByRole('button', { name: 'Wed' }))).not.toBe(colors.Highlight)
      await focusByKeyboard(page, mon)
      await expectOutline(mon, colors.Highlight)
      await expectSelected(mon, colors)
    })

    test('a disabled pressed toggle has a GrayText edge', async ({ page }) => {
      const colors = await open(page, '/components/toggle-group')
      const group = page.getByRole('toolbar', { name: 'Opening days, locked' })
      await expectDisabledSelected(page, group.getByRole('button', { name: 'Mon' }), colors)
    })

    test('the selected day is filled, with today marked on the fill', async ({ page }) => {
      await page.clock.setFixedTime(new Date(2026, 10, 20, 12))
      const colors = await open(page, '/components/calendar')
      const day = page.getByRole('button', { name: /^Today, Friday, November 20, 2026, selected/ }).first()
      await expectSelected(day, colors)
      await expectLabelOnFill(page, day, colors)
      expect(await background(day, '::after')).toBe(colors.HighlightText)
      const box = await boxInView(day)
      const dot = await pixel(page, box.x + box.width / 2, box.y + box.height - 6)
      expect(distance(dot, await onCanvas(page, colors.HighlightText))).toBeLessThanOrEqual(12)
      await focusByKeyboard(page, day)
      await expectOutline(day, colors.Highlight)
      await expectSelected(day, colors, `${colors.Canvas} 0px 0px 0px 2px inset`)
      // A day can turn unavailable while it holds focus; the focus mark stays.
      await day.evaluate((element) => element.parentElement!.setAttribute('data-disabled', 'true'))
      await expectOutline(day, colors.Highlight)
      expect(await css(day, 'outline-width')).toBe('2px')
    })

    test('a focused day that becomes unavailable shows focus and its selection together', async ({ page }) => {
      const colors = await open(page, '/components/calendar')
      const demo = page
        .locator('main div')
        .filter({ has: page.getByText('A picked day is held') })
        .filter({ has: page.getByRole('grid') })
        .last()
      const day = demo.getByRole('button', { name: /^Wednesday, November 18, 2026/ })
      await focusByKeyboard(page, day)
      await page.keyboard.press('Enter')
      await expect(demo.getByRole('button', { name: /^Wednesday, November 18, 2026, selected/ })).toBeFocused()
      await expect(day).toHaveAttribute('aria-disabled', 'true')
      await expectOutline(day, colors.Highlight)
      expect(await css(day, 'outline-width')).toBe('2px')
      for (const side of ['top', 'right', 'bottom', 'left']) {
        await expect.poll(() => css(day, `border-${side}-width`)).toBe('1px')
        expect(await css(day, `border-${side}-color`)).toBe(colors.GrayText)
      }
      expect(await edgesPainted(page, day, colors.GrayText)).toEqual(allEdges)
      await day.blur()
      await expectDisabledSelected(page, day, colors)
    })

    test('a range is one filled band', async ({ page }) => {
      await page.clock.setFixedTime(new Date(2026, 10, 17, 12))
      const colors = await open(page, '/components/calendar')
      for (const part of ['start', 'middle', 'end']) {
        const day = page.locator(`main td.ds-range-${part} > button`).first()
        await expectSelected(day, colors)
        await expectLabelOnFill(page, day, colors)
      }
      const today = page.locator('main td.ds-range-middle[data-today] > button')
      expect(await background(today, '::after')).toBe(colors.HighlightText)
      await focusByKeyboard(page, today)
      await expectOutline(today, colors.Highlight)
    })

    test('keyboard focus shows inside a range of several weeks', async ({ page }) => {
      await page.clock.setFixedTime(new Date(2026, 10, 17, 12))
      // Tall enough for the whole popover: it cannot be scrolled into view.
      await page.setViewportSize({ width: 1280, height: 1400 })
      await open(page, '/components/date-range-picker')
      const trigger = page.getByRole('combobox', { name: 'Report period' })
      await trigger.press('Enter')
      await page.getByRole('button', { name: 'This month' }).press('Enter')
      await expect(page.getByRole('dialog')).toBeHidden()
      await expect(trigger).toBeFocused()
      await trigger.press('Enter')
      // Selected days on all four sides: an outline outside the day is lost on them.
      const day = page.getByRole('dialog').getByRole('button', { name: /^Wednesday, November 11, 2026/ })
      // The popover is placed a frame after it mounts.
      await expect(day).toBeInViewport()
      const clip = await boxInView(day)
      const shoot = async () => (await page.screenshot({ clip, animations: 'disabled' })).toString('base64')
      const before = await shoot()
      await focusByKeyboard(page, day)
      await expect(day).toBeFocused()
      const changed = await page.evaluate(
        async (shots) => {
          const [a, b] = await Promise.all(
            shots.map(async (data) => {
              const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob())
              const context = new OffscreenCanvas(image.width, image.height).getContext('2d')!
              context.drawImage(image, 0, 0)
              return context.getImageData(0, 0, image.width, image.height)
            }),
          )
          const differs = (x: number, y: number) => [0, 1, 2].some((c) => Math.abs(a!.data[(y * a!.width + x) * 4 + c]! - b!.data[(y * a!.width + x) * 4 + c]!) > 40)
          const midX = Math.floor(a!.width / 2)
          const midY = Math.floor(a!.height / 2)
          const strip = (point: (depth: number) => [number, number]) => [0, 1, 2].some((depth) => differs(...point(depth)))
          return {
            top: strip((d) => [midX, d]),
            bottom: strip((d) => [midX, a!.height - 1 - d]),
            left: strip((d) => [d, midY]),
            right: strip((d) => [a!.width - 1 - d, midY]),
          }
        },
        [before, await shoot()],
      )
      expect(changed).toEqual(allEdges)
    })

    test('a disabled selected day has a GrayText edge', async ({ page }) => {
      await page.clock.setFixedTime(new Date(2026, 10, 10, 12))
      const colors = await open(page, '/components/calendar')
      const day = page.locator('main td[data-selected][data-disabled] > button')
      await expectDisabledSelected(page, day, colors)
    })

    test('the chosen time slot is filled and shows focus', async ({ page }) => {
      const colors = await open(page, '/components/time-picker')
      const trigger = page.getByRole('combobox', { name: 'Appointment time' })
      await trigger.press('Enter')
      await page.getByRole('option', { name: '10:00', exact: true }).press('Enter')
      await expect(page.getByRole('dialog')).toBeHidden()
      // The closed popup hands focus back a moment later; opened before that, it would lose focus to its trigger.
      await expect(trigger).toBeFocused()
      await trigger.press('Enter')
      const slot = page.getByRole('option', { name: '10:00', exact: true })
      await expect(slot).toBeFocused()
      await expectOutline(slot, colors.Highlight)
      await expectSelected(slot, colors)
      // A popup is placed a frame after it mounts.
      await expect(slot).toBeInViewport()
      await expectLabelOnFill(page, slot, colors)
      expect(await background(page.getByRole('option', { name: '10:15' }))).not.toBe(colors.Highlight)
    })

    test('a booked chosen time slot has a GrayText edge inside its border', async ({ page }) => {
      const colors = await open(page, '/components/time-picker')
      await page.getByRole('combobox', { name: 'Current appointment, locked' }).click()
      await expectDisabledSelected(page, page.getByRole('option', { name: '09:00 booked' }), colors, '-3px')
    })

    test('the matching date range preset is filled and shows focus', async ({ page }) => {
      const colors = await open(page, '/components/date-range-picker')
      await page.getByRole('combobox', { name: 'Report period' }).press('Enter')
      const preset = page.getByRole('button', { name: 'Last 7 days' })
      await expectSelected(preset, colors)
      await expectLabelOnFill(page, preset, colors)
      expect(await background(page.getByRole('button', { name: 'This month' }))).not.toBe(colors.Highlight)
      await focusByKeyboard(page, preset)
      await expectOutline(preset, colors.Highlight)
    })

    test('the current page is filled and shows focus', async ({ page }) => {
      const colors = await open(page, '/components/pagination')
      const nav = page.getByRole('navigation', { name: 'Pagination' }).first()
      const current = nav.getByRole('button', { name: 'Page 6' })
      await expectSelected(current, colors)
      await expectLabelOnFill(page, current, colors)
      expect(await background(nav.getByRole('button', { name: 'Page 5' }))).not.toBe(colors.Highlight)
      await focusByKeyboard(page, current)
      await expectOutline(current, colors.Highlight)
    })

    test('a pressed slider thumb is filled', async ({ page }) => {
      const colors = await open(page, '/components/slider')
      const thumb = page.getByRole('slider', { name: /^Duration:/ })
      const box = await boxInView(thumb)
      expect(await background(thumb)).not.toBe(colors.Highlight)
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
      await page.mouse.down()
      await expect.poll(() => background(thumb)).toBe(colors.Highlight)
      await page.mouse.up()
    })

    test('primary and danger buttons have a 2px border', async ({ page, browserName }) => {
      const colors = await open(page, '/components/button')
      const table = page.getByRole('table', { name: 'Button variants' })
      for (const [variant, width] of [['primary', '2px'], ['secondary', '1px'], ['outline', '1px'], ['ghost', '1px'], ['danger', '2px']] as const) {
        const row = table.getByRole('row', { name: new RegExp(`^${variant} `) })
        for (const button of await row.getByRole('button').all()) expect(await css(button, 'border-top-width'), variant).toBe(width)
      }
      const primary = table.getByRole('row', { name: /^primary / }).getByRole('button')
      expect(await css(primary.nth(1), 'border-top-color')).toBe(browserName === 'firefox' ? colors.ButtonBorder : colors.GrayText)
      for (const variant of ['primary', 'danger']) {
        const enabled = table.getByRole('row', { name: new RegExp(`^${variant} `) }).getByRole('button').first()
        expect(await css(enabled, 'border-top-color'), variant).toBe(colors.ButtonBorder)
      }
      await focusByKeyboard(page, primary.first())
      await expectOutline(primary.first(), colors.Highlight)
    })

    test('a full dialog and an extra wide sheet keep a CanvasText edge', async ({ page }) => {
      for (const [route, opener, edge] of [['/components/dialog', 'Import products', 'border-top'], ['/components/sheet', 'Open document', 'border-left']] as const) {
        const colors = await open(page, route)
        await page.getByRole('button', { name: opener }).click()
        const dialog = page.getByRole('dialog')
        expect(await css(dialog, `${edge}-width`)).toBe('1px')
        expect(await css(dialog, `${edge}-color`)).toBe(colors.CanvasText)
      }
    })

    test('dialog footers tell the main action from Cancel', async ({ page }) => {
      await open(page, '/components/dialog')
      await page.getByRole('button', { name: 'Edit visit' }).click()
      const dialog = page.getByRole('dialog')
      expect(await css(dialog.getByRole('button', { name: 'Save' }), 'border-top-width')).toBe('2px')
      expect(await css(dialog.getByRole('button', { name: 'Cancel' }), 'border-top-width')).toBe('1px')
      await open(page, '/components/alert-dialog')
      await page.getByRole('button', { name: 'Cancel appointment' }).first().click()
      const alert = page.getByRole('alertdialog')
      expect(await css(alert.getByRole('button', { name: 'Cancel appointment' }), 'border-top-width')).toBe('2px')
      expect(await css(alert.getByRole('button', { name: 'Keep appointment' }), 'border-top-width')).toBe('1px')
    })

    for (const dir of ['ltr', 'rtl'] as const) {
      test.describe(`bars, ${dir}`, () => {
        if (dir === 'rtl') test.beforeEach(({ page }) => rightToLeft(page))

        test('the selected tree row has a bar at its start', async ({ page }) => {
          const colors = await open(page, '/components/tree-view')
          const tree = page.getByRole('tree', { name: 'Folders' }).first()
          await expectBar(page, tree.getByRole('treeitem', { name: 'Lab reports' }), colors)
          await expectNoBar(page, tree.getByRole('treeitem', { name: 'Letters' }), colors)
        })

        test('the current side nav item has a bar at its start, also in the navigation sheet', async ({ page }) => {
          const colors = await open(page, '/components/app-shell')
          const sidebar = page.locator('[data-slot=app-shell-sidebar]').first()
          await expectBar(page, sidebar.locator('[data-slot=side-nav-item][aria-current=page]'), colors)
          await expectNoBar(page, sidebar.locator('[data-slot=side-nav-item]', { hasText: 'Settings' }), colors)
          await page.setViewportSize({ width: 390, height: 800 })
          await page.getByRole('button', { name: 'Open navigation' }).first().click()
          const sheet = page.getByRole('dialog')
          // The sheet slides in; wait for it to reach the edge before sampling pixels.
          const rtl = (await css(sheet, 'direction')) === 'rtl'
          await expect
            .poll(async () => {
              const { x, width } = (await sheet.boundingBox())!
              return rtl ? x + width : x
            })
            .toBe(rtl ? 390 : 0)
          await expectBar(page, sheet.locator('[data-slot=side-nav-item][aria-current=page]'), colors)
        })

        test('the open split list item has a bar at its start', async ({ page }) => {
          const colors = await open(page, '/components/split-layout')
          const items = page.locator('main [data-slot=split-list-item]')
          await expectBar(page, items.and(page.locator('[aria-current=page]')).first(), colors)
          await expectNoBar(page, items.filter({ hasText: 'Jonas Keller' }).first(), colors)
        })

        test('the selected row of a single-selection list has a bar, a multiple one does not', async ({ page }) => {
          const colors = await open(page, '/components/list')
          const single = page.getByRole('listbox', { name: 'Repeat' })
          await expectBar(page, single.getByRole('option', { name: /^Weekly/ }), colors)
          await expectNoBar(page, single.getByRole('option', { name: /^Monthly/ }), colors)
          await expectNoBar(page, page.getByRole('listbox', { name: 'People to notify' }).getByRole('option', { name: /Anna Hahn/ }), colors)
        })

        test('a disabled selected row has a GrayText bar', async ({ page }) => {
          const colors = await open(page, '/components/list')
          const row = page.getByRole('listbox', { name: 'Locked billing cycle' }).getByRole('option', { name: /^Yearly/ })
          expect(await background(row, '::before')).toBe(colors.GrayText)
          await openPage(page, '/components/tree-view')
          const item = page.getByRole('tree', { name: 'Locked archive' }).getByRole('treeitem', { name: 'Billing 2024' })
          await expect.poll(() => background(item, '::before')).toBe(colors.GrayText)
          const enabled = page.getByRole('tree', { name: 'Folders' }).first().getByRole('treeitem', { name: 'Lab reports' })
          expect(await background(enabled, '::before')).toBe(colors.Highlight)
        })

        for (const [name, route, find] of [
          ['list', '/components/list', (page: Page) => page.getByRole('listbox', { name: 'Repeat' }).getByRole('option', { name: /^Weekly/ })],
          ['tree', '/components/tree-view', (page: Page) => page.getByRole('tree', { name: 'Folders' }).first().getByRole('treeitem', { name: 'Lab reports' })],
          ['side nav', '/components/app-shell', (page: Page) => page.locator('[data-slot=app-shell-sidebar]').first().locator('[data-slot=side-nav-item][aria-current=page]')],
          ['split list', '/components/split-layout', (page: Page) => page.locator('main [data-slot=split-list-item][aria-current=page]').first()],
        ] as const) {
          test(`the bar of a focused current ${name} row starts inside the focus outline`, async ({ page }) => {
            const colors = await open(page, route)
            const row = find(page)
            await focusByKeyboard(page, row)
            await expectOutline(row, colors.Highlight)
            expect(await css(row, 'inset-inline-start', '::before')).toBe('4px')
            const [inBar, beside] = [await fromStart(row, 6), await fromStart(row, 3)]
            const box = await boxInView(row)
            const y = box.y + box.height / 2
            expect(distance(await pixel(page, inBar, y), await onCanvas(page, colors.Highlight))).toBeLessThanOrEqual(12)
            expect(distance(await pixel(page, beside, y), await onCanvas(page, colors.Canvas))).toBeLessThanOrEqual(12)
          })
        }

        test('a selected table row with no select column has a bar at its start', async ({ page }) => {
          const colors = await open(page, '/components/table')
          const table = page.getByRole('table', { name: 'Open referral' })
          const row = table.getByRole('row', { name: /^Ana Weber/ })
          await expectBar(page, row, colors, row.locator('td').first())
          await expectNoBar(page, table.getByRole('row', { name: /^Jonas Keller/ }).locator('td').first(), colors)
        })
      })
    }

    test.describe('right to left', () => {
      test.beforeEach(({ page }) => rightToLeft(page))

      test('the switch thumb sits at the start when off and at the end when on', async ({ page }) => {
        const colors = await open(page, '/components/switch')
        for (const [name, atLeft, atRight] of [
          ['Off', colors.ButtonFace, colors.CanvasText],
          ['On', colors.HighlightText, colors.Highlight],
        ] as const) {
          const track = page.locator('main label').filter({ hasText: new RegExp(`^\\s*${name}$`) }).getByRole('switch')
          expect(await css(track, 'direction')).toBe('rtl')
          const box = await boxInView(track)
          const y = box.y + box.height / 2
          expect(distance(await pixel(page, box.x + 10, y), await onCanvas(page, atLeft)), `${name}, left`).toBeLessThanOrEqual(12)
          expect(distance(await pixel(page, box.x + box.width - 10, y), await onCanvas(page, atRight)), `${name}, right`).toBeLessThanOrEqual(12)
        }
      })

      test('the thumb of an invalid switch stays where a valid one has it', async ({ page }) => {
        await open(page, '/components/field')
        const control = page.locator('main div').filter({ has: page.locator('input[aria-label="Invalid text"]') }).last().getByRole('switch')
        const thumb = control.locator('[data-slot=switch-thumb]')
        await expect.poll(() => css(control, 'border-top-width')).toBe('2px')
        await boxInView(control)
        const invalid = await thumb.boundingBox()
        await control.evaluate((element) => element.removeAttribute('aria-invalid'))
        await expect.poll(() => css(control, 'border-top-width')).toBe('1px')
        expect(await thumb.boundingBox()).toEqual(invalid)
      })

      test('progress and slider fill from the right', async ({ page }) => {
        const filledFromRight = async (rail: Locator, fill: Locator, colors: Palette) => {
          await expectBarFill(page, rail, fill, colors)
          const box = await boxInView(rail)
          const y = Math.floor(box.y + box.height / 2)
          expect(distance(await pixel(page, box.x + box.width - 4, y), await onCanvas(page, colors.CanvasText)), 'start').toBeLessThanOrEqual(12)
          expect(distance(await pixel(page, box.x + 4, y), await onCanvas(page, colors.Canvas)), 'end').toBeLessThanOrEqual(12)
        }
        let colors = await open(page, '/components/progress')
        const progress = page.locator('main').getByRole('progressbar', { name: 'Upload progress' }).last()
        await filledFromRight(progress, progress.locator('[data-slot=progress-indicator]'), colors)
        const unknown = page.locator('main').getByRole('progressbar', { name: 'Importing, amount unknown' }).last()
        await expectBarFill(page, unknown, unknown.locator('[data-slot=progress-indicator]'), colors)
        colors = await open(page, '/components/slider')
        const slider = page.locator('main [data-slot=slider]').filter({ has: page.getByRole('slider', { name: /^Duration:/ }) })
        await filledFromRight(slider.locator('[data-slot=slider-track]'), slider.locator('[data-slot=slider-range]'), colors)
      })

      test('a spinner keeps its gap on the left', async ({ page }) => {
        const colors = await open(page, '/components/progress')
        const spinner = page.locator('main [data-slot=spinner]').first()
        await expect.poll(() => css(spinner, 'border-left-color')).toBe(colors.Canvas)
        expect(await css(spinner, 'border-right-color')).toBe(await css(spinner, 'color'))
        await open(page, '/components/switch')
        const onThumb = page.getByRole('switch', { name: 'Saving on' }).locator('[data-slot=spinner]')
        await expect.poll(() => css(onThumb, 'border-left-color')).toMatch(/^rgba\(.*, 0\)$/)
        expect(await css(onThumb, 'border-right-color')).toBe(await css(onThumb, 'color'))
      })
    })

    test('the highlighted select option has an outline inside', async ({ page }) => {
      const colors = await open(page, '/components/select')
      await page.getByRole('combobox', { name: 'Doctor', exact: true }).first().press('Enter')
      const option = page.getByRole('option', { name: 'Dr. Lukas Becker' })
      await expectHighlighted(page, option, colors)
      expect(await css(page.getByRole('option', { name: 'Dr. Linh Nguyen' }), 'outline-style')).toBe('none')
    })

    test('highlighted menu items have an outline inside, the danger one too', async ({ page }) => {
      const colors = await open(page, '/components/dropdown-menu')
      await page.getByRole('button', { name: 'Appointment actions' }).first().press('Enter')
      const edit = page.getByRole('menuitem', { name: /^Edit/ })
      await expectHighlighted(page, edit, colors)
      await page.keyboard.press('End')
      await expectHighlighted(page, page.getByRole('menuitem', { name: 'Cancel appointment' }), colors)
      expect(await css(edit, 'outline-style')).toBe('none')
    })

    test('highlighted checkbox and radio menu items have an outline inside', async ({ page }) => {
      const colors = await open(page, '/components/dropdown-menu')
      // The second demo on the page holds both kinds.
      for (const role of ['menuitemcheckbox', 'menuitemradio'] as const) {
        await page.getByRole('button', { name: 'View', exact: true }).first().press('Enter')
        const item = page.getByRole(role).first()
        await item.focus()
        await expectHighlighted(page, item, colors)
        await page.keyboard.press('Escape')
      }
    })

    test('the highlighted command has an outline inside', async ({ page }) => {
      const colors = await open(page, '/components/command-palette')
      await page.locator('main [data-slot=command-palette-trigger]').first().click()
      const options = page.getByRole('dialog').getByRole('option')
      await expectHighlighted(page, options.first(), colors)
      expect(await css(options.nth(1), 'outline-style')).toBe('none')
    })

    test('the highlighted combobox, multi-select and filter options have an outline inside', async ({ page }) => {
      for (const [route, trigger] of [
        ['/components/combobox', page.getByRole('combobox', { name: 'Attending doctor' }).first()],
        ['/components/multi-select', page.getByRole('combobox', { name: 'Tags' }).first()],
        ['/components/filter-bar', page.getByRole('button', { name: /^Status/ }).first()],
        ['/components/filter-bar', page.getByRole('button', { name: /^Category/ }).first()],
      ] as const) {
        const colors = await open(page, route)
        await trigger.click()
        const options = page.getByRole('dialog').getByRole('option')
        await page.keyboard.press('Home')
        await expectHighlighted(page, options.and(page.locator('[data-selected=true]')), colors)
        expect(await css(options.and(page.locator('[data-selected=false]')).first(), 'outline-style')).toBe('none')
      }
    })

    test('progress has a rail with an edge and a CanvasText fill, known and unknown', async ({ page }) => {
      const colors = await open(page, '/components/progress')
      for (const name of ['Not started', 'Importing, amount unknown', 'Upload progress', 'Complete']) {
        const rail = page.locator('main').getByRole('progressbar', { name }).last()
        await expectBarFill(page, rail, rail.locator('[data-slot=progress-indicator]'), colors)
      }
    })

    test('a meter has a rail with an edge, a CanvasText fill, a dashed line when unknown and verdict icons in the text colour', async ({ page }) => {
      const colors = await open(page, '/components/meter')
      const named = (name: string) => page.locator('main [data-slot=meter]').filter({ has: page.getByText(name, { exact: true }) }).first()
      const booked = named('Morning')
      await expectBarFill(page, booked.locator('[data-slot=meter-rail]'), booked.locator('[data-slot=meter-fill]'), colors)
      const none = named('None booked').locator('[data-slot=meter-rail]')
      await expectOutline(none, colors.CanvasText)
      await expect(none.locator('[data-slot=meter-fill]')).toHaveCSS('width', '0px')
      const dashes = named('Evening').locator('[data-slot=meter-line] > span')
      expect(await css(dashes, 'border-top-style')).toBe('dashed')
      expect(await css(dashes, 'border-top-color')).toBe(colors.CanvasText)
      for (const name of ['Standard', 'Priority']) {
        await expect.poll(() => css(named(name).locator('svg'), 'color'), { message: name }).toBe(colors.CanvasText)
      }
    })

    test('the upload bar of a file row shows its amount', async ({ page }) => {
      const colors = await open(page, '/components/file-upload')
      const rail = page.getByRole('progressbar', { name: 'Uploading referral.pdf' }).first()
      await expectBarFill(page, rail, rail.locator('[data-slot=progress-indicator]'), colors)
    })

    test('the compact stepper bar shows its amount', async ({ page }) => {
      const colors = await open(page, '/components/stepper')
      const rail = page.locator('main [data-slot=stepper-compact] [data-slot=progress]').filter({ visible: true }).first()
      await expectBarFill(page, rail, rail.locator('[data-slot=progress-indicator]'), colors)
    })

    test('the slider has a rail with an edge and a CanvasText range', async ({ page }) => {
      const colors = await open(page, '/components/slider')
      const slider = page.locator('main [data-slot=slider]:not([data-disabled])').last()
      await expectBarFill(page, slider.locator('[data-slot=slider-track]'), slider.locator('[data-slot=slider-range]'), colors)
    })

    test('stepper connectors are painted CanvasText, done or not', async ({ page }) => {
      const colors = await open(page, '/components/stepper')
      const connectors = page.locator('main [data-slot=stepper]').first().locator('[data-slot=stepper-connector]')
      for (const connector of [connectors.first(), connectors.last()]) {
        expect(await background(connector)).toBe(colors.CanvasText)
        const box = await boxInView(connector)
        expect(await lineDistance(page, box.x + box.width / 2, box.y, await onCanvas(page, colors.CanvasText))).toBeLessThanOrEqual(12)
      }
    })

    test('the scroll area thumb is painted CanvasText', async ({ page }) => {
      const colors = await open(page, '/components/scroll-area')
      const area = page.locator('main [data-slot=scroll-area]').last()
      await area.hover()
      const thumb = area.locator('[data-slot=scroll-area-thumb]')
      await expect(thumb).toBeVisible()
      expect(await background(thumb)).toBe(colors.CanvasText)
      const box = (await thumb.boundingBox())!
      expect(distance(await pixel(page, box.x + box.width / 2, box.y + box.height / 2), await onCanvas(page, colors.CanvasText))).toBeLessThanOrEqual(12)
    })

    test('only the active tab is underlined, on a CanvasText baseline', async ({ page }) => {
      const colors = await open(page, '/components/tabs')
      const list = page.locator('main').getByRole('tablist', { name: 'Patient' }).last()
      await expect.poll(() => css(list, 'border-bottom-color')).toBe(colors.CanvasText)
      expect(await css(list, 'border-bottom-width')).toBe('1px')
      const underline = async (name: string) => {
        const box = await boxInView(list.getByRole('tab', { name }))
        return pixel(page, box.x + box.width / 2, box.y + box.height - 1)
      }
      for (const [name, color] of [['Overview', colors.Highlight], ['Visits', colors.Canvas], ['Billing', colors.Canvas]] as const) {
        await expect.poll(() => css(list.getByRole('tab', { name }), 'border-bottom-color'), { message: name }).toBe(color)
        expect(distance(await underline(name), await onCanvas(page, color)), name).toBeLessThanOrEqual(12)
      }
    })

    test('the underline of an active tab that is disabled is GrayText', async ({ page }) => {
      const colors = await open(page, '/components/tabs')
      const tab = page.locator('main').getByRole('tablist', { name: 'Account, billing closed' }).getByRole('tab', { name: 'Billing' })
      await expect(tab).toHaveAttribute('aria-selected', 'true')
      await expect(tab).toBeDisabled()
      await expect.poll(() => css(tab, 'border-bottom-color')).toBe(colors.GrayText)
    })

    test('a spinner keeps its gap, alone and inside a button', async ({ page }) => {
      const colors = await open(page, '/components/progress')
      await expectSpinnerGap(page.locator('main [data-slot=spinner]').first(), colors)
      await expectSpinnerGap(page.locator('main [data-slot=button] [data-slot=spinner]').first(), colors)
      await open(page, '/components/button')
      await expectSpinnerGap(page.locator('main [data-slot=button][aria-busy] [data-slot=spinner]').first(), colors)
    })

    test('a spinner keeps its gap inside a search field and a combobox', async ({ page }) => {
      // Both demos stop loading by a timer (700ms and 1800ms): hold it, so the spinner stays however slow the page is.
      await page.addInitScript(() => {
        const schedule = window.setTimeout.bind(window)
        window.setTimeout = ((run: TimerHandler, delay?: number, ...args: unknown[]) =>
          (delay ?? 0) >= 500 ? 0 : schedule(run, delay, ...args)) as typeof window.setTimeout
      })
      const colors = await open(page, '/components/search-field')
      await expectSpinnerGap(page.locator('main [data-slot=search-field] [data-slot=spinner]').first(), colors)
      await open(page, '/components/combobox')
      await expectSpinnerGap(page.locator('main [role=combobox] [data-slot=spinner]').first(), colors)
    })

    test('the saving spinner in a switch thumb keeps its gap', async ({ page }) => {
      await open(page, '/components/switch')
      for (const name of ['Saving off', 'Saving on']) {
        const spinner = page.getByRole('switch', { name }).locator('[data-slot=spinner]')
        await expect.poll(() => css(spinner, 'border-inline-end-color'), { message: name }).toMatch(/^rgba\(.*, 0\)$/)
      }
    })

    test('a badge has a CanvasText edge that keyboard focus replaces', async ({ page, browserName }) => {
      const colors = await open(page, '/components/badge')
      for (const name of ['Draft', 'Rejected', 'No dot']) {
        await expectEdge(page, page.locator('main [data-slot=badge]', { hasText: name }).first(), colors.CanvasText)
      }
      // A product may make a Badge a tooltip trigger; its focus outline must not be replaced by the edge.
      const badge = page.locator('main [data-slot=badge]', { hasText: 'Draft' }).first()
      await badge.evaluate((element) => element.setAttribute('tabindex', '0'))
      await focusByKeyboard(page, badge)
      await expect.poll(() => css(badge, 'outline-offset')).not.toBe('-1px')
      expect(await css(badge, 'outline-style')).not.toBe('none')
      // Not a library focus ring: the browser's own outline, which Firefox draws in the text colour.
      expect(await css(badge, 'outline-color')).toBe(browserName === 'firefox' ? colors.CanvasText : colors.Highlight)
    })

    test('the bell count has a CanvasText edge', async ({ page }) => {
      const colors = await open(page, '/components/notification-center')
      const count = page.getByRole('button', { name: 'Notifications, 3 unread' }).locator('[data-slot=notification-count]')
      await expectEdge(page, count, colors.CanvasText)
    })

    test('a change shows whether it is better or worse', async ({ page }) => {
      await open(page, '/components/description-list')
      for (const words of [', worse', ', better']) {
        const tone = page.locator('main [data-slot=description-tone]', { hasText: words }).first()
        expect(await css(tone, 'position')).toBe('static')
        expect(await css(tone, 'clip-path')).toBe('none')
        expect(await css(tone, 'margin-left')).toBe('0px')
        expect(await css(tone, 'white-space')).toBe('normal')
        const box = await boxInView(tone)
        expect(box.width).toBeGreaterThan(20)
        expect(box.height).toBeGreaterThan(10)
      }
    })

    test('separators are painted CanvasText', async ({ page }) => {
      const colors = await open(page, '/components/separator')
      const lines = page.locator('main [data-slot=separator]')
      await expectLine(page, lines.and(page.locator('[data-orientation=horizontal]')).first(), colors.CanvasText)
      await expectLine(page, lines.and(page.locator('[data-orientation=vertical]')).first(), colors.CanvasText)
    })

    test('the menu separator is painted CanvasText', async ({ page }) => {
      const colors = await open(page, '/components/dropdown-menu')
      await page.locator('main [aria-haspopup=menu]').first().click()
      await expect(page.locator('[data-slot=dropdown-menu-separator]')).toBeInViewport()
      await expectLine(page, page.locator('[data-slot=dropdown-menu-separator]'), colors.CanvasText)
    })

    test('the select separator is painted CanvasText', async ({ page }) => {
      const colors = await open(page, '/components/select')
      await page.getByRole('combobox', { name: 'Appointment type' }).click()
      const line = page.locator('[data-slot=select-separator]').first()
      await expect(line).toBeInViewport()
      await expectLine(page, line, colors.CanvasText)
    })

    test('timeline connectors are painted CanvasText', async ({ page }) => {
      const colors = await open(page, '/components/timeline')
      await expectLine(page, page.locator('main [data-slot=timeline-connector]').first(), colors.CanvasText)
    })

    test('a timeline note block has a CanvasText edge', async ({ page }) => {
      const colors = await open(page, '/components/timeline')
      await expectEdge(page, page.locator('main [data-slot=timeline-note-block]').first(), colors.CanvasText)
    })

    test('a tooltip has a CanvasText edge', async ({ page }) => {
      const colors = await open(page, '/components/tooltip')
      await focusByKeyboard(page, page.locator('main').getByRole('button', { name: 'Edit' }).first())
      await expectEdge(page, page.locator('[data-slot=tooltip-content]'), colors.CanvasText)
    })

    test('a picked chip has a CanvasText edge', async ({ page }) => {
      const colors = await open(page, '/components/multi-select')
      await expectEdge(page, page.locator('main [data-slot=multi-select-chip]').first(), colors.CanvasText)
    })

    test('the table toolbar band has a CanvasText edge, with and without a selection', async ({ page }) => {
      const colors = await open(page, '/components/table')
      const toolbar = page.locator('main [data-slot=table-toolbar]').first()
      await expectEdge(page, toolbar, colors.CanvasText)
      await page.locator('main [data-slot=table-row] [role=checkbox]').first().click()
      await expect(toolbar).toContainText('selected')
      await expectEdge(page, toolbar, colors.CanvasText)
    })

    test('the auth brand panel has a CanvasText edge', async ({ page }) => {
      await page.setViewportSize({ width: 1600, height: 900 })
      const colors = await open(page, '/components/auth-layout')
      await expectEdge(page, page.locator('main [data-slot=auth-layout-brand]').first(), colors.CanvasText)
    })

    test('only a done step marker gets a ring', async ({ page }) => {
      const colors = await open(page, '/components/stepper')
      const markers = page.locator('main [data-slot=stepper]').first().locator('[data-slot=stepper-marker]')
      await expectEdge(page, markers.first(), colors.CanvasText)
      expect(await background(markers.first())).toBe(colors.Canvas)
      for (const other of [markers.nth(1), markers.last()]) expect(await css(other, 'outline-style')).toBe('none')
    })

    test('a skeleton has a GrayText outline and keeps its pulse', async ({ page }) => {
      const colors = await open(page, '/components/skeleton')
      const skeleton = page.locator('main [data-slot=skeleton]').first()
      await expectEdge(page, skeleton, colors.GrayText)
      await page.emulateMedia({ reducedMotion: 'no-preference' })
      expect(await css(skeleton, 'animation-name')).toBe('pulse')
    })

    for (const [part, route] of [
      ['select', '/components/select'],
      ['combobox', '/components/combobox'],
      ['multi-select', '/components/multi-select'],
      ['date-picker', '/components/date-picker'],
      ['date-range-picker', '/components/date-range-picker'],
      ['time-picker', '/components/time-picker'],
    ] as const) {
      test(`the ${part} placeholder is GrayText`, async ({ page }) => {
        const colors = await open(page, route)
        if (part === 'multi-select') {
          // Every demo starts with picks: clear one.
          await page.locator('main').getByRole('combobox', { name: 'Regions' }).press('Enter')
          await page.getByRole('button', { name: 'Clear' }).press('Enter')
          await page.keyboard.press('Escape')
          await expect(page.getByRole('dialog')).toBeHidden()
        }
        const trigger = page.locator(`main [data-slot=${part}-trigger][data-placeholder]:not(:disabled)`).first()
        await expect.poll(() => css(trigger, 'color')).toBe(colors.GrayText)
        await focusByKeyboard(page, trigger)
        await expectOutline(trigger, colors.Highlight)
      })
    }

    test('a trigger with a value is not GrayText', async ({ page }) => {
      const colors = await open(page, '/components/time-picker')
      const trigger = page.locator('main [data-slot=time-picker-trigger]:not([data-placeholder]):not(:disabled)').first()
      expect(await css(trigger, 'color')).not.toBe(colors.GrayText)
    })

    test('the command palette trigger placeholder is GrayText', async ({ page }) => {
      const colors = await open(page, '/components/command-palette')
      const trigger = page.locator('main [data-slot=command-palette-trigger]').first()
      expect(await css(trigger.locator('span').first(), 'color')).toBe(colors.GrayText)
      await focusByKeyboard(page, trigger)
      await expectOutline(trigger, colors.Highlight)
    })

    test('a disabled select option is GrayText', async ({ page }) => {
      const colors = await open(page, '/components/select')
      await page.getByRole('combobox', { name: 'Doctor', exact: true }).first().click()
      const option = page.getByRole('option', { name: /on leave/ })
      await expectUnavailable(option, colors)
      // No demo option has secondary words: add them, coloured as a product would.
      await option.evaluate((el) => el.insertAdjacentHTML('beforeend', '<span class="text-fg-muted" data-testid="secondary">Back Monday</span>'))
      expect(await css(option.getByTestId('secondary'), 'color')).toBe(colors.GrayText)
      expect(await css(page.getByRole('option').first(), 'color')).not.toBe(colors.GrayText)
    })

    for (const [role, name] of [['menuitem', 'Reset columns'], ['menuitemcheckbox', 'Email'], ['menuitemradio', 'Spacious']] as const) {
      test(`a disabled ${role} is GrayText`, async ({ page }) => {
        const colors = await open(page, '/components/dropdown-menu')
        await page.getByRole('button', { name: 'View', exact: true }).click()
        const item = page.getByRole(role, { name })
        await expectUnavailable(item, colors)
        if (role === 'menuitem') expect(await css(item.locator('[data-slot=dropdown-menu-shortcut]'), 'color')).toBe(colors.GrayText)
      })
    }

    test('a disabled command palette item is GrayText, its secondary words too', async ({ page }) => {
      const colors = await open(page, '/components/command-palette')
      await page.locator('main [data-slot=command-palette-trigger]').first().click()
      const item = page.getByRole('option', { name: /Export orders/ })
      await expectUnavailable(item, colors)
      for (const part of [item.locator('span span'), item.locator('kbd'), item.locator('svg')]) expect(await css(part, 'color')).toBe(colors.GrayText)
    })

    test('an option past the maximum is GrayText at full opacity, box included', async ({ page }) => {
      const colors = await open(page, '/components/multi-select')
      await page.locator('main').getByRole('combobox', { name: 'Regions' }).click()
      await page.getByRole('option', { name: 'Hamburg' }).click()
      const option = page.getByRole('option', { name: 'Hesse' })
      await expectUnavailable(option, colors)
      expect(await css(option, 'opacity')).toBe('1')
      expect(await css(option.locator('[aria-hidden]').first(), 'border-top-color')).toBe(colors.GrayText)
    })

    test('a disabled tag is GrayText at full opacity', async ({ page }) => {
      const colors = await open(page, '/components/tag')
      const tag = page.locator('main [data-slot=tag][aria-disabled=true]').first()
      await expectUnavailable(tag, colors)
      expect(await css(tag, 'opacity')).toBe('1')
    })

    test('a disabled code box is GrayText', async ({ page }) => {
      const colors = await open(page, '/components/otp-input')
      const box = page.getByRole('group', { name: 'Locked code' }).locator('input').first()
      await expectUnavailable(box, colors)
      expect(await css(page.getByRole('group', { name: 'Wrong code' }).locator('input').first(), 'color')).not.toBe(colors.GrayText)
    })

    for (const [part, route, selector] of [
      ['button', '/components/button', 'main button[data-slot=button][data-variant=primary]:disabled'],
      ['checkbox', '/components/checkbox', 'main [data-slot=checkbox]:disabled'],
      ['radio', '/components/radio-group', 'main [data-slot=radio-group-item]:disabled'],
      ['switch', '/components/switch', 'main [data-slot=switch]:disabled'],
      ['segment', '/components/segmented-control', 'main [data-slot=segmented-control-item][data-state=on]:disabled'],
      ['toggle', '/components/toggle-group', 'main [data-slot=toggle-group-item]:disabled'],
      ['tab', '/components/tabs', 'main [data-slot=tabs-trigger]:disabled'],
      ['accordion title', '/components/accordion', 'main [data-slot=accordion-trigger]:disabled'],
      ['password toggle', '/components/input-group', 'main [data-slot=input-group-password-toggle]:disabled'],
      ['page button', '/components/pagination', 'main [data-slot=pagination] > button:disabled'],
      ['calendar day', '/components/calendar', 'main [data-slot=calendar] td[data-disabled] > button'],
    ] as const) {
      test(`a disabled ${part} is GrayText at full opacity`, async ({ page, browserName }) => {
        const colors = await open(page, route)
        const target = page.locator(selector).first()
        await expect.poll(() => css(target, 'opacity')).toBe('1')
        // These are marked by their edge. Firefox leaves the text colour of the two with no content alone.
        if (part === 'checkbox' || part === 'radio' || part === 'switch') await expect.poll(() => css(target, 'border-top-color')).toBe(colors.GrayText)
        if (browserName !== 'firefox' || (part !== 'radio' && part !== 'switch')) await expectUnavailable(target, colors)
      })
    }

    test('a calendar day that turns unavailable under focus is GrayText', async ({ page }) => {
      await page.clock.setFixedTime(new Date(2026, 10, 10, 12))
      const colors = await open(page, '/components/calendar')
      const day = page.getByRole('button', { name: /^Wednesday, November 11, 2026/ }).first()
      await focusByKeyboard(page, day)
      expect(await css(day, 'color')).not.toBe(colors.GrayText)
      await day.evaluate((element) => element.parentElement!.setAttribute('data-disabled', 'true'))
      await expectUnavailable(day, colors)
    })

    test('a disabled slider is GrayText at full opacity: rail, range and thumb', async ({ page }) => {
      const colors = await open(page, '/components/slider')
      const slider = page.locator('main [data-slot=slider][data-disabled]').filter({ has: page.getByRole('slider', { name: 'Duration', exact: true }) })
      const thumb = slider.getByRole('slider', { name: 'Duration' })
      const track = slider.locator('[data-slot=slider-track]')
      const range = slider.locator('[data-slot=slider-range]')
      await expect.poll(() => css(slider, 'opacity')).toBe('1')
      expect(await css(track, 'outline-color')).toBe(colors.GrayText)
      expect(await background(range)).toBe(colors.GrayText)
      expect(await css(thumb, 'border-top-color')).toBe(colors.GrayText)
      const box = await boxInView(range)
      expect(distance(await pixel(page, box.x + box.width / 4, box.y + box.height / 2), await onCanvas(page, colors.GrayText))).toBeLessThanOrEqual(12)
    })

    const contentBox = (target: Locator) =>
      target.evaluate((element) => {
        const style = getComputedStyle(element)
        const sum = (...names: string[]) => names.reduce((total, name) => total + parseFloat(style.getPropertyValue(name)), 0)
        const rect = element.getBoundingClientRect()
        return [
          rect.width - sum('border-left-width', 'border-right-width', 'padding-left', 'padding-right'),
          rect.height - sum('border-top-width', 'border-bottom-width', 'padding-top', 'padding-bottom'),
        ].map(Math.round)
      })

    // [name, selector in the demo, whether padding gives the pixel back]
    for (const [part, selector, padded] of [
      ['input', 'input[aria-label="Invalid text"]', true],
      ['input in a group', 'input[aria-label="Invalid amount"]', false],
      ['textarea', 'textarea', true],
      ['select trigger', '[data-slot=select-trigger]', true],
      ['combobox trigger', '[data-slot=combobox-trigger]', true],
      ['multi-select trigger', '[data-slot=multi-select-trigger]', true],
      ['date field', '[data-slot=date-picker] input', true],
      ['date range picker trigger', '[data-slot=date-range-picker-trigger]', true],
      ['time picker trigger', '[data-slot=time-picker-trigger]', true],
      ['checkbox', '[data-slot=checkbox]', false],
      ['radio item', '[data-slot=radio-group-item]', false],
      ['switch', '[data-slot=switch]', false],
    ] as const) {
      test(`an invalid ${part} has a 2px CanvasText border`, async ({ page }) => {
        const colors = await open(page, '/components/field')
        const demo = page.locator('main div').filter({ has: page.locator('input[aria-label="Invalid text"]') }).last()
        const control = demo.locator(selector)
        for (const side of ['top', 'right', 'bottom', 'left']) {
          await expect.poll(() => css(control, `border-${side}-width`)).toBe('2px')
          // The invalid switch rule names CanvasText itself.
          expect(await css(control, `border-${side}-color`)).toBe(part === 'switch' ? colors.CanvasText : colors.ButtonBorder)
        }
        const invalid = await contentBox(control)
        const padding = await css(control, 'padding-left')
        const thumb = part === 'switch' ? await control.locator('[data-slot=switch-thumb]').boundingBox() : null
        await control.evaluate((element) => (element.closest('[data-slot=radio-group]') ?? element).removeAttribute('aria-invalid'))
        await expect.poll(() => css(control, 'border-top-width')).toBe('1px')
        const valid = await contentBox(control)
        // A control of fixed height has no vertical padding to give back.
        if (padded && (part === 'textarea' || part === 'multi-select trigger')) expect(valid).toEqual(invalid)
        else if (padded) expect(valid[0]).toBe(invalid[0])
        // The group's own padding makes room for its unit and is left alone.
        else if (part === 'input in a group') expect(await css(control, 'padding-left')).toBe(padding)
        if (thumb) expect(await control.locator('[data-slot=switch-thumb]').boundingBox()).toEqual(thumb)
      })
    }

    const invalidDemo = (page: Page) => page.locator('main div').filter({ has: page.locator('input[aria-label="Invalid text"]') }).last()

    test('an invalid switch that is on has a CanvasText border', async ({ page }) => {
      const colors = await open(page, '/components/field')
      const control = invalidDemo(page).getByRole('switch')
      await control.click()
      await expect.poll(() => background(control)).toBe(colors.Highlight)
      await expect.poll(() => css(control, 'border-top-color')).toBe(colors.CanvasText)
      expect(await css(control, 'border-top-width')).toBe('2px')
    })

    test('a disabled invalid switch that is off keeps the GrayText border', async ({ page }) => {
      const colors = await open(page, '/components/field')
      const control = invalidDemo(page).getByRole('switch')
      await control.evaluate((element) => element.setAttribute('disabled', ''))
      await expect(control).not.toBeChecked()
      await expect.poll(() => css(control, 'border-top-color')).toBe(colors.GrayText)
      expect(await css(control, 'border-top-width')).toBe('2px')
    })

    test('an invalid input nested inside its group keeps the room for the unit', async ({ page }) => {
      await open(page, '/components/field')
      const control = invalidDemo(page).locator('input[aria-label="Invalid amount"]')
      await control.evaluate((element) => {
        const wrapper = document.createElement('div')
        element.before(wrapper)
        wrapper.append(element)
      })
      await expect.poll(() => css(control, 'border-top-width')).toBe('2px')
      const invalid = await css(control, 'padding-right')
      await control.evaluate((element) => element.removeAttribute('aria-invalid'))
      await expect.poll(() => css(control, 'border-top-width')).toBe('1px')
      expect(await css(control, 'padding-right')).toBe(invalid)
    })

    test('an invalid code box has a 2px CanvasText border', async ({ page }) => {
      const colors = await open(page, '/components/otp-input')
      const box = page.locator('main [data-slot=otp-input] > input[aria-invalid=true]').first()
      await expect.poll(() => css(box, 'border-top-width')).toBe('2px')
      expect(await css(box, 'border-top-color')).toBe(colors.ButtonBorder)
      expect(await css(page.locator('main [data-slot=otp-input] > input:not([aria-invalid])').first(), 'border-top-width')).toBe('1px')
    })

    test('a drop zone turns solid and 2px with a file over it, and is 2px when invalid', async ({ page }) => {
      const colors = await open(page, '/components/field')
      const invalid = page.locator('main [data-slot=file-upload]').filter({ hasText: 'Invalid upload' })
      await expect.poll(() => css(invalid, 'border-top-width')).toBe('2px')
      expect(await css(invalid, 'border-top-style')).toBe('dashed')
      expect(await css(invalid, 'border-top-color')).toBe(colors.CanvasText)

      await open(page, '/components/file-upload')
      const zone = page.locator('main [data-slot=file-upload]').first()
      expect(await css(zone, 'border-top-style')).toBe('dashed')
      const rest = await contentBox(zone)
      const restBox = (await zone.boundingBox())!
      await zone.dispatchEvent('dragover', { dataTransfer: await page.evaluateHandle(() => new DataTransfer()) })
      await expect.poll(() => css(zone, 'border-top-style')).toBe('solid')
      expect(await css(zone, 'border-top-width')).toBe('2px')
      expect(await css(zone, 'border-top-color')).toBe(colors.CanvasText)
      expect((await contentBox(zone))[0]).toBeGreaterThanOrEqual(rest[0]!)
      expect(Math.abs((await zone.boundingBox())!.height - restBox.height)).toBeLessThanOrEqual(1)
    })

    const colorOf = (target: Locator) => css(target, 'color')

    /** The icon is drawn in the colour its part gives text, which the mode picks (CanvasText, LinkText, GrayText). */
    const expectPartColor = async (icon: Locator) => {
      const part = icon.locator('xpath=..')
      await expect.poll(async () => (await colorOf(icon)) === (await colorOf(part))).toBe(true)
    }

    test('the select chevron takes the text colour, GrayText when the trigger is disabled', async ({ page }) => {
      const colors = await open(page, '/components/select')
      const trigger = page.locator('main [data-slot=select-trigger]:disabled').first()
      await expect.poll(() => colorOf(trigger.locator('svg'))).toBe(colors.GrayText)
      await expectPartColor(page.locator('main [data-slot=select-trigger]:not(:disabled) svg').first())
    })

    for (const [part, route, selector] of [
      ['accordion chevron', '/components/accordion', '[data-slot=accordion-trigger]:not(:disabled) svg'],
      ['list arrow', '/components/list', '[data-slot=list-arrow]'],
      ['list check', '/components/list', 'svg[data-slot=list-check]'],
      ['done file icon', '/components/file-upload', '[data-slot=file-item][data-state=done] > svg'],
      ['failed file icon', '/components/file-upload', '[data-slot=file-item][data-state=error] > svg'],
      ['drop zone icon', '/components/file-upload', '[data-slot=file-upload] > svg'],
      ['tree icon', '/components/tree-view', '[data-slot=tree-item]:not([aria-disabled=true]) > span:not([data-slot]) > svg'],
      ['date picker icon', '/components/date-picker', '[data-slot=date-picker-trigger]:not(:disabled) svg'],
      ['typed date button icon', '/components/date-picker', '[data-slot=date-picker] button svg'],
    ] as const) {
      test(`the ${part} takes the text colour`, async ({ page }) => {
        await open(page, route)
        await expectPartColor(page.locator(`main ${selector}`).first())
      })
    }

    test('a calendar arrow that stops at min is GrayText, the other is not', async ({ page }) => {
      const colors = await open(page, '/components/date-picker')
      const form = page.locator('main form').filter({ has: page.getByRole('textbox', { name: 'Follow-up date' }) })
      await form.getByRole('button', { name: 'Open calendar' }).click()
      const calendar = page.getByRole('dialog')
      await expect.poll(() => colorOf(calendar.getByRole('button', { name: /Previous Month/ }).locator('svg'))).toBe(colors.GrayText)
      expect(await colorOf(calendar.getByRole('button', { name: /Next Month/ }).locator('svg'))).not.toBe(colors.GrayText)
    })

    test('a time that is not a time has a 2px border after the check, a valid one 1px', async ({ page }) => {
      await open(page, '/components/time-field')
      const from = page.getByRole('spinbutton', { name: 'From' })
      const to = page.getByRole('spinbutton', { name: 'To' })
      await to.fill('late')
      await page.getByRole('button', { name: 'Save hours' }).click()
      await expect.poll(() => css(to, 'border-top-width')).toBe('2px')
      expect(await css(from, 'border-top-width')).toBe('1px')
    })

    test('a toast icon takes the text colour', async ({ page }) => {
      const colors = await open(page, '/components/toast')
      await page.locator('main').getByRole('button', { name: 'Success', exact: true }).click()
      await expect.poll(() => colorOf(page.locator('svg[data-slot=toast-icon]').first())).toBe(colors.CanvasText)
    })

    const add = (target: Locator, slot?: string) =>
      target.evaluate((element, name) => {
        const svg = element.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'svg'))
        svg.setAttribute('class', 'probe text-primary')
        if (name) svg.setAttribute('data-slot', name)
      }, slot)

    test('an icon follows a Highlight fill and a disabled part', async ({ page }) => {
      const colors = await open(page, '/components/segmented-control')
      const on = page.locator('main [data-slot=segmented-control-item][data-state=on]:not(:disabled)').first()
      await add(on)
      await expect.poll(() => colorOf(on.locator('svg.probe'))).toBe(colors.HighlightText)
      const off = page.locator('main [data-slot=segmented-control-item]:disabled').first()
      await add(off)
      await expect.poll(() => colorOf(off.locator('svg.probe'))).toBe(colors.GrayText)
    })

    test('a chart mark keeps its own colour', async ({ page, browserName }) => {
      test.skip(browserName === 'firefox', 'Firefox has no forced-color-adjust: preserve-parent-color, so it forces the SVG colour')
      const colors = await open(page, '/components/segmented-control')
      const mark = page.locator('main [data-slot=segmented-control-item][data-state=off]:not(:disabled)').first()
      await add(mark, 'sparkline')
      expect(await colorOf(mark.locator('svg.probe'))).not.toBe(colors.CanvasText)
      await mark.evaluate((element) => {
        const chart = element.appendChild(document.createElement('span'))
        chart.setAttribute('data-slot', 'chart')
        const svg = chart.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'svg'))
        svg.setAttribute('class', 'chart-probe text-primary')
      })
      expect(await colorOf(mark.locator('svg.chart-probe'))).not.toBe(colors.CanvasText)
    })

    test('a link button is underlined at rest, in the forced text colour', async ({ page }) => {
      const colors = await open(page, '/components/button')
      const link = page.locator('main button[data-variant=link]:not(:disabled)').first()
      await expect.poll(() => css(link, 'text-decoration-line')).toBe('underline')
      expect(await css(page.locator('main button[data-variant=primary]').first(), 'text-decoration-line')).toBe('none')
      // An author colour and a thick line: the pixels tell whether the mode forces the underline's colour at paint.
      await link.evaluate((element) => Object.assign((element as HTMLElement).style, { textDecorationColor: 'rgb(255, 0, 0)', textDecorationThickness: '3px' }))
      const text = await boxInView(link)
      // The underline hangs below the box, by how much depends on the engine and the platform.
      const box = { ...text, height: text.height + 8 }
      const redPixels = async () => {
        const shot = (await page.screenshot({ clip: box, animations: 'disabled' })).toString('base64')
        return page.evaluate(async (data) => {
          const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob())
          const context = new OffscreenCanvas(image.width, image.height).getContext('2d')!
          context.drawImage(image, 0, 0)
          const pixels = context.getImageData(0, 0, image.width, image.height).data
          let count = 0
          for (let i = 0; i < pixels.length; i += 4) if (pixels[i]! > 200 && pixels[i + 1]! < 60 && pixels[i + 2]! < 60) count++
          return count
        }, shot)
      }
      const red = await redPixels()
      expect(red).toBe(0)
      // Control: without the forcing the same underline is red, so the sample does see it.
      await link.evaluate((element) => Object.assign((element as HTMLElement).style, { forcedColorAdjust: 'none', color: 'rgb(0, 128, 0)' }))
      expect(await redPixels()).toBeGreaterThan(0)
      expect(await css(link, 'color')).not.toBe(colors.GrayText)
    })

    const chartOf = (page: Page, title: RegExp) =>
      page.locator('main [data-slot=chart]').filter({ has: page.getByRole('group', { name: title }) })

    /** Lengths of the painted runs across a part, column by column: a thin part may land between two pixel rows. */
    const paintedRuns = async (page: Page, target: Locator) => {
      const clip = await boxInView(target)
      const shot = (await page.screenshot({ clip, animations: 'disabled' })).toString('base64')
      return page.evaluate(async (data) => {
        const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob())
        const context = new OffscreenCanvas(image.width, image.height).getContext('2d')!
        context.drawImage(image, 0, 0)
        const pixels = context.getImageData(0, 0, image.width, image.height).data
        const probe = document.body.appendChild(document.createElement('div'))
        probe.style.backgroundColor = 'Canvas'
        const canvas = getComputedStyle(probe).backgroundColor.match(/\d+/g)!.map(Number)
        probe.remove()
        const runs: number[] = []
        let length = 0
        for (let x = 0; x <= image.width; x++) {
          const painted = x < image.width && Array.from({ length: image.height }, (_, y) => (y * image.width + x) * 4)
            .some((i) => [0, 1, 2].some((c) => Math.abs(pixels[i + c]! - canvas[c]!) > 100))
          if (painted) length++
          else if (length) {
            runs.push(length)
            length = 0
          }
        }
        return runs
      }, shot)
    }

    const dashes = ['none', '8px, 4px', '3px', '10px, 3px, 2px, 3px']
    const swatchRuns = [[18], [8, 6], [3, 3, 3], [10, 2]]

    test('every bar is painted CanvasText, below zero too', async ({ page }) => {
      const colors = await open(page, '/components/chart')
      const bars = chartOf(page, /^Net change/).locator('[data-slot=bar]')
      await expect(bars).toHaveCount(4)
      for (const bar of await bars.all()) {
        expect(await background(bar)).toBe(colors.CanvasText)
        const box = await boxInView(bar)
        const got = await pixel(page, box.x + box.width / 2, box.y + box.height / 2)
        expect(distance(got, await onCanvas(page, colors.CanvasText))).toBeLessThanOrEqual(12)
      }
    })

    test('the zero line of bars below zero is GrayText', async ({ page }) => {
      const colors = await open(page, '/components/chart')
      const zero = chartOf(page, /^Net change/).locator('[data-slot=bar-zero]').first()
      expect(await background(zero)).toBe(colors.GrayText)
    })

    test('the active bar row has a Highlight outline inside', async ({ page }) => {
      const colors = await open(page, '/components/chart')
      const chart = chartOf(page, /^Net change/)
      const rows = chart.locator('[data-slot=bar-row]')
      expect(await css(rows.last(), 'outline-style')).toBe('none')
      await focusByKeyboard(page, chart.getByRole('group', { name: /^Net change/ }))
      await expectOutline(rows.last(), colors.Highlight)
      expect(await css(rows.last(), 'outline-offset')).toBe('-2px')
      expect(await css(rows.first(), 'outline-style')).toBe('none')
    })

    test('axis text and end labels take the text colour, and the grid is GrayText', async ({ page }) => {
      const colors = await open(page, '/components/chart')
      const chart = chartOf(page, /^Visits by channel/)
      for (const slot of ['x-label', 'y-label', 'line-label']) {
        expect(await css(chart.locator(`[data-slot=${slot}]`).first(), 'fill'), slot).toBe(colors.CanvasText)
      }
      for (const line of await chart.locator('[data-slot=grid-line]').all()) expect(await css(line, 'stroke')).toBe(colors.GrayText)
    })

    test('each of four lines is CanvasText with its own dash pattern, gaps included', async ({ page }) => {
      const colors = await open(page, '/components/chart')
      const chart = chartOf(page, /^Visits by channel/)
      const lines = chart.locator('[data-slot=line-series]')
      await expect(lines).toHaveCount(4)
      for (const [index, line] of (await lines.all()).entries()) {
        expect(await css(line, 'stroke')).toBe(colors.CanvasText)
        expect(await css(line, 'stroke-dasharray')).toBe(dashes[index])
        expect(await css(line, 'stroke-linecap')).toBe(index ? 'butt' : 'round')
      }
      // A line with a gap is two subpaths under one pattern, and a point alone between gaps is a dot.
      expect((await lines.nth(1).getAttribute('d'))!.match(/M/g)).toHaveLength(2)
      expect(await css(chart.locator('[data-slot=line-dot]').first(), 'fill')).toBe(colors.CanvasText)
    })

    test('legend and tooltip swatches show the dash pattern of their line', async ({ page }) => {
      await open(page, '/components/chart')
      const chart = chartOf(page, /^Visits by channel/)
      const legend = chart.getByRole('list', { name: 'Legend' }).locator('[data-slot=chart-swatch]')
      const check = async (swatches: Locator) => {
        await expect(swatches).toHaveCount(4)
        for (const [index, swatch] of (await swatches.all()).entries()) {
          expect(await css(swatch, 'height')).toBe('2px')
          const runs = await paintedRuns(page, swatch)
          expect(runs.length, `series ${index + 1}: ${runs}`).toBe(swatchRuns[index]!.length)
          runs.forEach((run, i) => expect(Math.abs(run - swatchRuns[index]![i]!), `series ${index + 1}: ${runs}`).toBeLessThanOrEqual(1))
        }
      }
      await check(legend)
      await focusByKeyboard(page, chart.getByRole('group', { name: /^Visits by channel/ }))
      await check(chart.getByRole('tooltip').locator('[data-slot=chart-swatch]'))
    })

    test('the read position has a CanvasText line and dots ringed in Canvas', async ({ page }) => {
      const colors = await open(page, '/components/chart')
      const chart = chartOf(page, /^Visits by channel/)
      await focusByKeyboard(page, chart.getByRole('group', { name: /^Visits by channel/ }))
      expect(await css(chart.locator('[data-slot=crosshair]'), 'stroke')).toBe(colors.CanvasText)
      const dot = chart.locator('[data-slot=active-dot]').first()
      expect(await css(dot, 'fill')).toBe(colors.CanvasText)
      expect(await css(dot, 'stroke')).toBe(colors.Canvas)
    })

    test('a single line and a sparkline are solid CanvasText', async ({ page }) => {
      const colors = await open(page, '/components/chart')
      const spark = page.locator('main [data-slot=sparkline] > path').first()
      expect(await css(spark, 'stroke')).toBe(colors.CanvasText)
      expect(await css(spark, 'stroke-dasharray')).toBe('none')
      await open(page, '/layouts/detail')
      const line = page.locator('[data-slot=line-series]').first()
      await expect(line).toBeAttached()
      expect(await css(line, 'stroke')).toBe(colors.CanvasText)
      expect(await css(line, 'stroke-dasharray')).toBe('none')
    })

    // The icon rule lists parts one by one, so this catches a part that is dropped from it or never added.
    test('every icon at rest on a component page has the text colour around it', async ({ page }) => {
      test.slow()
      const strays: string[] = []
      let checked = 0
      for (const slug of readdirSync(join(import.meta.dirname, '../dist/components'), { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => entry.name)) {
        await open(page, `/components/${slug}`)
        const icons = await page.evaluate(() =>
          [...document.querySelectorAll('main svg')]
            .filter((icon) => !icon.closest('[data-slot=chart], [data-slot=sparkline]'))
            .map((icon) => ({
              stray: getComputedStyle(icon).color !== getComputedStyle(icon.parentElement!).color,
              where: `${icon.closest('[data-slot]')?.getAttribute('data-slot') ?? 'no slot'} ${icon.getAttribute('class') ?? ''}`,
            })))
        checked += icons.length
        strays.push(...icons.filter((icon) => icon.stray).map((icon) => `${slug}: ${icon.where}`))
      }
      expect(strays).toEqual([])
      // A sweep that found no icons would prove nothing.
      expect(checked).toBeGreaterThan(100)
    })

    test('the current destination of a top navigation has no fill and a Highlight line, its focus outline is inside and its count has an edge', async ({ page }) => {
      const colors = await open(page, '/components/top-nav')
      const shell = page.locator('main [data-slot=app-shell]').first()
      await shell.evaluate((element) => {
        const frame = element.closest<HTMLElement>('.resize-x')!
        frame.style.width = '1000px'
        frame.style.maxWidth = 'none'
      })
      const nav = shell.getByRole('navigation', { name: 'Main' })
      const current = nav.getByRole('link', { name: 'Today' })
      await current.scrollIntoViewIfNeeded()
      expect(await css(current, 'background-color')).toMatch(/, 0\)$|^transparent$/)
      expect(await current.evaluate((element) => getComputedStyle(element, '::after').backgroundColor)).toBe(colors.Highlight)
      expect(await current.evaluate((element) => getComputedStyle(element, '::after').height)).toBe('2px')
      expect(await nav.getByRole('link', { name: /^Team/ }).evaluate((element) => getComputedStyle(element, '::after').content)).toBe('none')
      await expectOutline(nav.locator('[data-slot=badge]'), colors.CanvasText)
      await focusByKeyboard(page, current)
      await expectOutline(current, colors.Highlight)
      expect(await css(current, 'outline-offset')).toBe('-2px')
      // An outline around the page at rest runs along the bar's lower edge, over the Highlight line.
      const main = shell.locator('[data-slot=app-shell-main]')
      expect(await css(main, 'outline-style')).toBe('none')
      await main.evaluate((element: HTMLElement) => {
        element.tabIndex = -1
        element.focus()
      })
      expect(await css(main, 'outline-style')).toBe('solid')
    })

    test('the current destination of a bottom bar has no pill and a Highlight line, More too, its focus outline is inside and its count has an edge', async ({ page }) => {
      const colors = await open(page, '/components/bottom-nav')
      const shells = page.locator('main [data-slot=app-shell]')
      const bar = shells.first().locator('[data-slot=bottom-nav]')
      const current = bar.getByRole('link', { name: 'Today' })
      await current.scrollIntoViewIfNeeded()
      expect(await background(current.locator('[data-slot=bottom-nav-pill]'))).toMatch(/, 0\)$|^transparent$/)
      expect(await background(current, '::after')).toBe(colors.Highlight)
      expect(await css(current, 'height', '::after')).toBe('2px')
      expect(await css(bar.getByRole('link', { name: /^Team/ }), 'content', '::after')).toBe('none')
      await expectOutline(bar.locator('[data-slot=badge]'), colors.CanvasText)
      await focusByKeyboard(page, current)
      await expectOutline(current, colors.Highlight)
      expect(await css(current, 'outline-offset')).toBe('-2px')
      // The booking form is outside the destinations the bar shows, so More holds the mark.
      const more = shells.nth(3).getByRole('button', { name: /^More/ })
      await more.scrollIntoViewIfNeeded()
      expect(await background(more.locator('[data-slot=bottom-nav-pill]'))).toMatch(/, 0\)$|^transparent$/)
      expect(await background(more, '::after')).toBe(colors.Highlight)
      expect(await css(more.locator('svg'), 'color')).toBe(await css(more, 'color'))
    })

    test('a media thumbnail keeps the box’s border, gives the plate an edge, thickens on hover and draws its icons in the text colour', async ({ page }) => {
      const colors = await open(page, '/components/media-thumbnail')
      const tile = page.getByRole('link', { name: 'Play video: Cleaning, 8 minutes 46 seconds' })
      const box = tile.locator('[data-slot=media-thumbnail-box]')
      await tile.scrollIntoViewIfNeeded()
      expect(await css(box, 'border-top-style')).toBe('solid')
      expect(await css(box, 'border-top-width')).toBe('1px')
      await expectOutline(tile.locator('[data-slot=media-thumbnail-plate]'), colors.CanvasText)
      const edge = box.locator('span.border-primary')
      expect(await css(edge, 'border-top-width')).toBe('0px')
      await tile.hover()
      await expect.poll(() => css(edge, 'border-top-width')).toBe('1px')
      const failed = page.getByRole('group', { name: 'Opening the till, Could not be made' })
      await expect.poll(async () => (await css(failed.locator('svg'), 'color')) === (await css(failed.locator('svg').locator('xpath=..'), 'color'))).toBe(true)
      expect(await css(failed.locator('svg').locator('xpath=..'), 'color')).toBe(colors.CanvasText)
      await focusByKeyboard(page, tile)
      await expectOutline(tile, colors.Highlight)
    })
  })
}

// Normal mode: the range-middle day lost its `!` flags for the mode above, so its rank over the selected styles is checked here.
test('a pressed day in the middle of a range keeps its soft fill', async ({ page, browserName }) => {
  test.skip(browserName === 'firefox', 'Playwright Firefox does not set :active for a held Space key')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await openPage(page, '/components/calendar')
  const day = page.locator('main td.ds-range-middle > button').first()
  await focusByKeyboard(page, day)
  const rest = await background(day)
  await page.keyboard.down('Space')
  expect(await day.evaluate((element) => element.matches(':active'))).toBe(true)
  await expect.poll(() => background(day)).toBe(rest)
  await page.keyboard.up('Space')
})

// HeatMap: every fill is gone, so a block that rises with the step carries the value.
for (const scheme of ['light', 'dark'] as const) {
  test.describe(`forced colors heat map, ${scheme} palette`, () => {
    test.use({ contextOptions: { forcedColors: 'active', colorScheme: scheme } })

    const map = (page: Page, title: RegExp) => page.locator('main [data-slot=chart]').filter({ has: page.getByRole('group', { name: title }) })

    test('a block rises a fifth of the cell with each step, on a grey grid, with dot and line in the text colour', async ({ page }) => {
      const colors = await open(page, '/components/chart')
      const week = map(page, /^Appointments by day and hour/)
      for (const step of [1, 2, 3, 4, 5]) {
        for (const part of ['heat-cell', 'heat-swatch']) {
          const block = week.locator(`[data-slot=${part}] > [data-step="${step}"]`).first()
          expect(await background(block)).toBe(colors.CanvasText)
          const share = await block.evaluate((element) => element.getBoundingClientRect().height / element.parentElement!.getBoundingClientRect().height)
          expect(share, `${part} step ${step}`).toBeCloseTo(step / 5, 1)
        }
      }
      const block = await boxInView(week.locator('[data-slot=heat-cell] > [data-step="5"]').first())
      expect(distance(await pixel(page, block.x + block.width / 2, block.y + block.height / 2), await onCanvas(page, colors.CanvasText))).toBeLessThanOrEqual(12)
      const cell = week.locator('[data-slot=heat-cell]').first()
      expect(await css(cell, 'outline-color')).toBe(colors.GrayText)
      expect(await css(cell, 'outline-style')).toBe('solid')
      expect(await css(week.locator('[data-slot=heat-cell] circle').first(), 'fill')).toBe(colors.CanvasText)
      expect(await css(map(page, /^Calls with gaps/).locator('[data-slot=heat-cell] line').first(), 'stroke')).toBe(colors.CanvasText)
    })

    test('no data keeps a Canvas patch under its line on a page in the other mode', async ({ page }) => {
      await page.addInitScript((mode) => localStorage.setItem('ds-mode', mode), scheme === 'light' ? 'dark' : 'light')
      const colors = await open(page, '/components/chart')
      const mark = map(page, /^Calls with gaps/).locator('[data-slot=heat-cell] [data-slot=heat-mark]:has(line)').first()
      expect(await background(mark)).toBe(colors.Canvas)
      const box = await boxInView(mark)
      expect(distance(await pixel(page, box.x + box.width * 0.2, box.y + box.height * 0.2), await onCanvas(page, colors.Canvas))).toBeLessThanOrEqual(12)
    })

    test('printed values stand alone, without blocks', async ({ page }) => {
      await open(page, '/components/chart')
      const values = map(page, /^Bookings by room/)
      await expect(values.locator('[data-slot=heat-cell] [data-step]').first()).toBeHidden()
      await expect(values.locator('[data-slot=heat-cell]').first()).toHaveText('12')
    })

    test('over a drawing the lines are grey and solid, the grid dotted and the blocks full', async ({ page }) => {
      const colors = await open(page, '/components/chart')
      const plan = map(page, /^Where people wait/)
      expect(await css(plan.locator('[data-slot=heat-drawing] path').first(), 'stroke')).toBe(colors.GrayText)
      expect(await css(plan.locator('[data-slot=heat-cell]').first(), 'outline-style')).toBe('dotted')
      expect(await css(plan.locator('[data-slot=heat-cell] > [data-step]').first(), 'opacity')).toBe('1')
    })

    test('the cell being read has a Highlight edge', async ({ page }) => {
      const colors = await open(page, '/components/chart')
      const week = map(page, /^Appointments by day and hour/)
      await focusByKeyboard(page, week.getByRole('group'))
      expect(await css(week.locator('[data-slot=heat-active]'), 'border-top-color')).toBe(colors.Highlight)
      // The reading starts on the highest cell, whose block is full: a Canvas line parts the edge from it.
      expect(await css(week.locator('[data-slot=heat-active]'), 'outline-color')).toBe(colors.Canvas)
      await expectOutline(week.getByRole('group'), colors.Highlight)
    })
  })
}

test.describe('slider marks in forced colors', () => {
  for (const colorScheme of ['light', 'dark'] as const) {
    test(`are drawn in CanvasText, grey when disabled, ${colorScheme}`, async ({ page }) => {
      await page.emulateMedia({ forcedColors: 'active', colorScheme })
      const colors = await open(page, '/components/slider')
      const bar = page.locator('main [data-slot=slider]').filter({ has: page.getByRole('slider', { name: 'Position', exact: true }) })
      const current = bar.locator('[data-slot=slider-mark][data-current]')
      const other = bar.locator('[data-slot=slider-mark]:not([data-current])').last()
      await boxInView(bar)
      for (const mark of [current, other]) expect(await background(mark)).toBe(colors.CanvasText)
      expect((await current.boundingBox())!.height).toBeGreaterThan((await other.boundingBox())!.height)
      const box = (await other.boundingBox())!
      expect(distance(await pixel(page, box.x + box.width / 2, box.y + box.height / 2), await onCanvas(page, colors.CanvasText))).toBeLessThanOrEqual(12)
      await bar.evaluate((element) => element.setAttribute('data-disabled', ''))
      expect(await background(other)).toBe(colors.GrayText)
    })
  }
  test('keep a moment and an overlapping stretch apart from the playing stretch', async ({ page }) => {
    await page.emulateMedia({ forcedColors: 'active' })
    const colors = await open(page, '/components/slider')
    const thumb = page.getByRole('slider', { name: 'Position', exact: true })
    const bar = page.locator('main [data-slot=slider]').filter({ has: thumb })
    // 3:20: the playing stretch holds the moment at 4:35.
    for (const key of ['Shift+ArrowRight', 'Shift+ArrowRight']) await thumb.press(key)
    await boxInView(bar)
    const marks = bar.locator('[data-slot=slider-mark]')
    const [other, playing, moment] = [(await marks.nth(0).boundingBox())!, (await marks.nth(1).boundingBox())!, (await marks.nth(5).boundingBox())!]
    expect(playing.height).toBeGreaterThan(other.height)
    expect(other.y + other.height).toBeLessThanOrEqual(playing.y - 1)
    const [x, row] = [Math.round(moment.x), Math.floor(moment.y) + 2]
    const [ink, ground] = [await onCanvas(page, colors.CanvasText), await onCanvas(page, colors.Canvas)]
    expect(distance(await pixel(page, x - 4, row), ink)).toBeLessThanOrEqual(12)
    expect(distance(await pixel(page, x, row), ground)).toBeLessThanOrEqual(12)
    expect(distance(await pixel(page, x + 2, row), ink)).toBeLessThanOrEqual(12)
  })
  test('mirror with the slider in right-to-left', async ({ page }) => {
    await page.emulateMedia({ forcedColors: 'active' })
    await rightToLeft(page)
    await open(page, '/components/slider')
    const bar = page.locator('main [data-slot=slider]').filter({ has: page.getByRole('slider', { name: 'Position', exact: true }) })
    // The first moment is 20 seconds in, so it sits near the right end.
    const [frame, mark] = [(await bar.boundingBox())!, (await bar.locator('[data-slot=slider-mark]:not([data-current])').nth(2).boundingBox())!]
    expect(mark.x).toBeGreaterThan(frame.x + frame.width * 0.9)
  })
})

test('video player in forced colors', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active' })
  await page.setViewportSize({ width: 1280, height: 800 })
  const colors = await open(page, '/components/video-player')
  const root = page.getByRole('group', { name: 'Setting up the reader', exact: true })
  const row = root.getByRole('button', { name: /Pairing/ })
  await row.click()
  await expect(row).toHaveAttribute('aria-current', 'true')
  await expect.poll(() => background(row, '::before')).toBe(colors.Highlight)
  await expect.poll(() => css(row, 'width', '::before')).toBe('4px')
  const slider = root.getByRole('slider', { name: 'Position' })
  await slider.focus()
  await slider.press('ArrowRight')
  await expectOutline(root.locator('[data-slot=video-player-bubble]'), colors.CanvasText)
  const waiting = page.getByRole('group', { name: 'Waiting', exact: true })
  await page.getByRole('button', { name: 'Run out of data' }).click()
  await expectOutline(waiting.locator('[data-slot=video-player-status][data-plate]'), colors.CanvasText)
  await root.getByRole('button', { name: 'Full screen', exact: true }).click()
  await root.getByRole('button', { name: 'Moments', exact: true }).click()
  for (const part of ['bar', 'panel']) await expectOutline(root.locator(`[data-slot=video-player-${part}]`), colors.CanvasText)
})

test('the picture viewer in forced colors keeps the edges of its controls and its failed picture', async ({ page, browserName }) => {
  await page.emulateMedia({ forcedColors: 'active' })
  await page.setViewportSize({ width: 1280, height: 800 })
  const colors = await open(page, '/components/lightbox')
  await page.getByRole('button', { name: 'A file that does not load' }).click()
  const root = page.getByRole('dialog')
  const icon = root.locator('[data-slot=lightbox-message] svg')
  await expect(icon).toBeVisible()
  await expect.poll(() => css(icon, 'color')).toBe(colors.CanvasText)
  await expect.poll(() => background(root)).toBe(colors.Canvas)
  for (const part of [root.getByRole('button', { name: 'Close' }), root.getByRole('button', { name: 'Next' }), root.locator('[data-slot=lightbox-place]')]) {
    await expect.poll(() => css(part, 'border-top-width')).toBe('1px')
  }
  // Firefox draws a button's edge in ButtonBorder.
  const edge = browserName === 'firefox' ? colors.ButtonBorder : colors.CanvasText
  for (const name of ['Close', 'Next']) await expect.poll(() => css(root.getByRole('button', { name }), 'border-top-color')).toBe(edge)
  await expect.poll(() => css(root.locator('[data-slot=lightbox-place]'), 'border-top-color')).toBe(colors.CanvasText)
  const ink = (name: string) => css(root.getByRole('button', { name }), 'color')
  expect(await ink('Previous')).not.toBe(await ink('Next'))
})

test('a server list in forced colors: the ✕, stale, disabled, highlighted and "Use" rows', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active' })
  await page.clock.install()
  await openPage(page, '/components/combobox')
  const trigger = page.getByRole('combobox', { name: 'Supplier', exact: true })
  await expect(trigger).toBeVisible()
  const colors = await palette(page)
  await expect.poll(() => css(page.getByRole('button', { name: 'Clear Supplier' }), 'color')).toBe(colors.CanvasText)
  await trigger.click()
  const search = page.getByRole('combobox', { name: 'Search suppliers' })
  await expect(search).toBeFocused()
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 60_000))
  const list = page.getByRole('dialog', { name: 'Search suppliers' })
  await search.pressSequentially('web')
  await expect.poll(() => css(list.getByText('Hafen Logistik'), 'color')).toBe(colors.GrayText)
  await page.clock.runFor(600)
  const [best, blocked, use] = [list.getByRole('option', { name: /Weber/ }), list.getByRole('option', { name: /Webstuhl/ }), list.getByRole('option', { name: 'Use "web"' })]
  await expectOutline(best, colors.Highlight)
  for (const line of ['Webstuhl AG', 'Blocked: unpaid invoices']) await expect.poll(() => css(blocked.getByText(line), 'color')).toBe(colors.GrayText)
  await search.press('End')
  await expectOutline(use, colors.Highlight)
})

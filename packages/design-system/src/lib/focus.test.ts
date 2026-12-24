import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { focusRing, focusRingInset, focusWithinRing, openRing } from './focus.js'

const components = join(__dirname, '../components')
const sources = readdirSync(components, { recursive: true })
  .map(String)
  .filter((file) => file.endsWith('.tsx') && !file.includes('.test.'))
  .map((file) => [file, readFileSync(`${components}/${file}`, 'utf8')] as const)

const ownFocusStyle =
  /(focus-visible|focus|focus-within):(ring-[0-9]|ring-ring|ring-inset|outline-[0-9]|outline-ring|shadow-\[)|has-focus-visible:(ring|shadow)|has-\[:focus-visible\]:(ring|shadow)|(?<!\])data-\[state=open\]:(ring-[0-9]|ring-ring|shadow-\[)/

describe('focus', () => {
  it('draws one look: a 2px ring with a soft glow, or the ring alone where an edge would clip the glow', () => {
    expect(focusRing).toContain('focus-visible:ring-2')
    expect(focusRing).toContain('focus-visible:shadow-[0_0_0_7px_var(--glow)]')
    expect(focusRingInset).toContain('focus-visible:ring-2')
    expect(focusRingInset).toContain('focus-visible:ring-inset')
  })

  it('keeps a transparent outline, so forced-colors mode still paints a focus mark where box shadows vanish', () => {
    for (const look of [focusRing, focusRingInset, focusWithinRing, openRing]) {
      expect(look).toContain('outline-hidden')
      expect(look).not.toContain('outline-none')
    }
    expect(focusRingInset).toContain('forced-colors:focus-visible:-outline-offset-2')
  })

  it('adds no specificity with the open condition, so an invalid field keeps its danger ring while open', () => {
    for (const cls of openRing.split(' ')) expect(cls.startsWith('[:where(body:not(:has(')).toBe(true)
  })

  it('is drawn only through lib/focus, so no component keeps a look of its own', () => {
    expect(sources.filter(([, source]) => ownFocusStyle.test(source)).map(([file]) => file)).toEqual([])
  })
})

import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

// Ties the forced-colors block to the components: a renamed slot or state attribute would silently drop its rule.
// What the rules paint is checked by apps/showcase/e2e/forced-colors.spec.ts.
const theme = readFileSync(join(process.cwd(), 'src/styles/theme.css'), 'utf8')
const start = theme.indexOf('@media (forced-colors: active)')
const block = theme.slice(start, theme.indexOf('\n}', start)).replace(/\/\*[\s\S]*?\*\//g, '')

const components = join(process.cwd(), 'src/components')
const source = readdirSync(components, { recursive: true })
  .map(String)
  .filter((file) => /\.tsx?$/.test(file) && !file.includes('.test.'))
  .map((file) => readFileSync(join(components, file), 'utf8'))
  .join('\n')

const named = (pattern: RegExp) => [...new Set([...block.matchAll(pattern)].map((match) => match[1]!))]

describe('forced-colors block', () => {
  it('names only slots a component renders', () => {
    const slots = named(/\[data-slot="([\w-]+)"\]/g)
    expect(slots.length).toBeGreaterThan(0)
    expect(slots.filter((slot) => !source.includes(`data-slot="${slot}"`))).toEqual([])
  })

  // data-state, data-disabled and data-highlighted come from Radix, data-selected also from lib/command.tsx, data-today and data-selected from react-day-picker; every other attribute is written by a component.
  it('names only attributes a component writes', () => {
    const attributes = named(/\[(data-[\w-]+)/g).filter((name) => !['data-slot', 'data-state', 'data-today', 'data-selected', 'data-disabled', 'data-highlighted'].includes(name))
    expect(attributes.filter((name) => !source.includes(`${name}=`))).toEqual([])
  })

  // `transparent` removes a fill and `inherit` takes the part's colour; neither paints a colour of its own.
  it('writes system colours only', () => {
    const values = named(/(?:^|[\s;{])(?:[\w-]*color):\s*([^;]+);/g)
    expect(values.filter((value) => !/^(Canvas|CanvasText|Highlight|HighlightText|GrayText|transparent|inherit)$/.test(value))).toEqual([])
  })
})

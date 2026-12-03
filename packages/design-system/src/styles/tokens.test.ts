import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const theme = readFileSync(join(process.cwd(), 'src/styles/theme.css'), 'utf8')
const block = (selector: string) => {
  const start = theme.indexOf(selector)
  return theme.slice(start, theme.indexOf('\n}', start))
}
const token = (css: string, name: string) => css.match(new RegExp(`--${name}:\\s*([^;]+);`))?.[1]?.trim()

function luminance(oklch: string) {
  const [L, C, h] = oklch.match(/oklch\(([\d.]+) ([\d.]+) ([\d.]+)\)/)!.slice(1).map(Number) as [number, number, number]
  const a = C * Math.cos((h * Math.PI) / 180)
  const b = C * Math.sin((h * Math.PI) / 180)
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  const clamp = (v: number) => Math.min(1, Math.max(0, v))
  const r = clamp(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s)
  const g = clamp(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s)
  const bl = clamp(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s)
  return 0.2126 * r + 0.7152 * g + 0.0722 * bl
}
const contrast = (fg: string, bg: string) => {
  const [hi, lo] = [luminance(fg), luminance(bg)].sort((x, y) => y - x) as [number, number]
  return (hi + 0.05) / (lo + 0.05)
}

function sources(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? sources(join(dir, entry.name)) : entry.name.endsWith('.tsx') && !entry.name.includes('.test.') ? [join(dir, entry.name)] : [],
  )
}

describe('status colours', () => {
  const modes = { light: block(':root {'), 'dark (OS)': block(':root:not([data-mode="light"])'), dark: block(':root[data-mode="dark"]') }

  it.each(Object.entries(modes))('defines info, apart from the brand hue, with readable text on its soft fill, in %s', (_, css) => {
    for (const name of ['info', 'info-soft', 'info-soft-fg']) expect(token(css, name)).toMatch(/^oklch\([\d.]+ [\d.]+ [\d.]+\)$/)
    expect(token(css, 'info-soft-fg')).not.toContain('brand')
    expect(contrast(token(css, 'info-soft-fg')!, token(css, 'info-soft')!)).toBeGreaterThanOrEqual(4.5)
  })

  it('maps info to Tailwind colours', () => {
    for (const name of ['info', 'info-soft', 'info-soft-fg']) expect(token(block('@theme inline'), `color-${name}`)).toBe(`var(--${name})`)
  })
})

describe('type tokens', () => {
  it('defines the small and large steps the components need', () => {
    const inline = block('@theme inline')
    expect(token(inline, 'text-micro')).toBe('11px')
    expect(token(inline, 'text-body-lg')).toBe('15px')
  })

  it('leaves no pixel font size in a component', () => {
    const offenders = sources(join(process.cwd(), 'src/components')).filter((file) => /text-\[\d+px\]/.test(readFileSync(file, 'utf8')))
    expect(offenders).toEqual([])
  })
})

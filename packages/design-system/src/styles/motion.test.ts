import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const stylesDir = join(process.cwd(), 'src/styles')
const theme = readFileSync(join(stylesDir, 'theme.css'), 'utf8')
const token = (name: string) => theme.match(new RegExp(`--${name}:\\s*([^;]+);`))?.[1]?.trim()
const ms = (name: string) => Number(token(name)?.match(/var\(--duration-(\d+)\)/)?.[1])

function sources(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? sources(join(dir, entry.name)) : entry.name.endsWith('.tsx') && !entry.name.includes('.test.') ? [join(dir, entry.name)] : [],
  )
}

describe('motion tokens', () => {
  it('defines the duration scale and the enter, exit and standard easings', () => {
    expect([0, 50, 100, 150, 200, 250, 400].map((value) => token(`duration-${value}`))).toEqual(['0ms', '50ms', '100ms', '150ms', '200ms', '250ms', '400ms'])
    expect(token('ease-enter')).toBe('cubic-bezier(0.2, 0.7, 0.2, 1)')
    expect(token('ease-exit')).toBe('cubic-bezier(0.4, 0, 1, 1)')
    expect(token('ease-standard')).toBe('cubic-bezier(0.4, 0, 0.2, 1)')
  })

  it('makes every default transition and every animation use the tokens', () => {
    expect(token('default-transition-duration')).toBe('var(--duration-150)')
    expect(token('default-transition-timing-function')).toBe('var(--ease-standard)')
    for (const name of ['animate-pop', 'animate-draw', 'animate-accordion-down', 'animate-accordion-up']) {
      expect(token(name)).toMatch(/var\(--duration-\d+\) var\(--ease-(enter|exit|standard)\)/)
    }
  })

  it('closes faster than it opens', () => {
    expect(ms('animate-accordion-up')).toBeLessThan(ms('animate-accordion-down'))
    expect(token('animate-accordion-up')).toContain('var(--ease-exit)')
  })

  it('stops library motion under reduced motion, except the spinner', () => {
    const rule = theme.slice(theme.indexOf('@media (prefers-reduced-motion: reduce)'))
    expect(rule).toMatch(/\[data-slot\][^{]*\{[^}]*animation-duration: 0ms !important;[^}]*transition-duration: 0ms !important;/)
    expect(rule).toMatch(/\[data-slot="spinner"\][^{]*\{[^}]*animation-duration: 1s !important;[^}]*animation-iteration-count: infinite !important;/)
  })

  it('leaves no raw duration or easing in a component', () => {
    const raw = /(?<![-\w])(duration-(\d|\[)|ease-(in|out|linear|\[))/
    const offenders = sources(join(stylesDir, '../components')).filter((file) => raw.test(readFileSync(file, 'utf8')))
    expect(offenders).toEqual([])
  })
})

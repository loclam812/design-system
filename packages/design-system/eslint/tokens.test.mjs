// @vitest-environment node
import { colorTokens } from './tokens.mjs'

describe('colorTokens', () => {
  it('reads the colour tokens of the package theme', () => {
    const tokens = colorTokens()
    expect(tokens.has('primary')).toBe(true)
    expect(tokens.has('fg-muted')).toBe(true)
    expect(tokens.has('danger-soft-fg')).toBe(true)
    expect(tokens.has('blue-500')).toBe(false)
  })

  it('reads only --color-* declarations from the given CSS', () => {
    expect(colorTokens(':root{--color-a-b: red; --radius: 4px}')).toEqual(new Set(['a-b']))
  })
})

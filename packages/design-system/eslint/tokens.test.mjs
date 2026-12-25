// @vitest-environment node
import { colorTokens, tokenNames } from './tokens.mjs'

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

describe('tokenNames', () => {
  it('reads the type, radius and shadow names of the package theme', () => {
    expect(tokenNames('text').has('body-lg')).toBe(true)
    expect(tokenNames('radius')).toEqual(new Set(['sm', 'md', 'lg']))
    expect(tokenNames('shadow')).toEqual(new Set(['sm', 'md', 'lg', 'primary']))
  })

  it('leaves out the companion properties of a type token', () => {
    expect(tokenNames('text', '--text-h1: 22px; --text-h1--line-height: 28px')).toEqual(new Set(['h1']))
  })
})

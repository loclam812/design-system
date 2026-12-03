import { inlineKey } from './direction.js'

describe('inlineKey', () => {
  it('swaps ← and → in right-to-left and leaves every other key', () => {
    expect(inlineKey('ArrowLeft', 'rtl')).toBe('ArrowRight')
    expect(inlineKey('ArrowRight', 'rtl')).toBe('ArrowLeft')
    expect(inlineKey('ArrowRight', 'ltr')).toBe('ArrowRight')
    expect(inlineKey('ArrowDown', 'rtl')).toBe('ArrowDown')
  })
})

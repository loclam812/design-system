import { mergeLabels } from './merge-labels.js'

describe('mergeLabels', () => {
  it('keeps the default for a missing or undefined entry and takes the given word otherwise', () => {
    const defaults = { retry: 'Retry', count: (n: number) => `${n} items`, close: 'Close' }
    const words = mergeLabels(defaults, { retry: 'Erneut versuchen', count: undefined })
    expect(words.retry).toBe('Erneut versuchen')
    expect(words.count(2)).toBe('2 items')
    expect(words.close).toBe('Close')
  })
})

import { cn } from './cn.js'

describe('cn', () => {
  it('keeps a type-scale size next to a text color', () => {
    expect(cn('text-body text-fg')).toBe('text-body text-fg')
  })

  it('lets a later size override an earlier one', () => {
    expect(cn('text-body', 'text-small')).toBe('text-small')
  })
})

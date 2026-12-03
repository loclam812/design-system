import { cn } from './cn.js'

describe('cn', () => {
  it('keeps a type-scale size next to a text color', () => {
    expect(cn('text-body text-fg')).toBe('text-body text-fg')
  })

  it('lets a later size override an earlier one', () => {
    expect(cn('text-body', 'text-small')).toBe('text-small')
  })

  it('knows the micro and body-lg sizes, so a colour beside them stays', () => {
    expect(cn('text-micro text-fg-muted')).toBe('text-micro text-fg-muted')
    expect(cn('text-body text-fg', 'text-body-lg')).toBe('text-fg text-body-lg')
  })
})

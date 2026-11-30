// @vitest-environment node
import { Linter } from 'eslint'
import { classTokens, utilityOf, variantsOf } from './class-names.mjs'

function tokensOf(code) {
  let tokens = []
  const capture = { create: () => ({ JSXAttribute: (node) => { if (node.name.name === 'className') tokens = classTokens(node).map((t) => t.token) } }) }
  new Linter().verify(code, {
    plugins: { t: { rules: { capture } } },
    rules: { 't/capture': 'error' },
    languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
  })
  return tokens
}

describe('classTokens', () => {
  it('splits a string literal', () => {
    expect(tokensOf('<div className="p-2 hover:bg-primary" />')).toEqual(['p-2', 'hover:bg-primary'])
  })

  it('drops template-literal fragments that touch an expression', () => {
    expect(tokensOf('<div className={`bg-${tone}-500 p-2`} />')).toEqual(['p-2'])
  })

  it('reads string literals and object keys inside cn', () => {
    expect(tokensOf("<div className={cn('gap-2', on && 'text-fg', { 'mt-1': x })} />")).toEqual(['gap-2', 'text-fg', 'mt-1'])
  })

  it('reads both branches of a ternary and the right side of &&', () => {
    expect(tokensOf("<div className={open ? 'bg-red-500' : 'p-3'} />")).toEqual(['bg-red-500', 'p-3'])
    expect(tokensOf("<div className={on && 'p-2'} />")).toEqual(['p-2'])
  })

  it('skips other attributes and dynamic values', () => {
    expect(tokensOf('<div className={classes} />')).toEqual([])
  })
})

describe('utilityOf and variantsOf', () => {
  it('drops variant prefixes and the important modifier', () => {
    expect(utilityOf('data-[state=open]:sm:p-4!')).toBe('p-4')
    expect(utilityOf('!p-4')).toBe('p-4')
    expect(utilityOf('[&_svg]:size-4')).toBe('size-4')
    expect(variantsOf('data-[state=open]:sm:p-4')).toEqual(['data-[state=open]', 'sm'])
  })
})

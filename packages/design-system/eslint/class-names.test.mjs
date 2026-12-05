// @vitest-environment node
import { Linter } from 'eslint'
import { classTokens, utilityOf, variantsOf } from './class-names.mjs'

function tokensOf(code) {
  const tokens = []
  const capture = { create: () => ({ JSXAttribute: (node) => { tokens.push(...classTokens(node).map((t) => t.token)) } }) }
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

  it('reads every *ClassName attribute and skips other attributes', () => {
    expect(tokensOf('<X contentClassName="p-2" title="m-1" className="gap-1" />')).toEqual(['p-2', 'gap-1'])
  })

  it('reads helpers called as members and twMerge, twJoin and tagged templates', () => {
    expect(tokensOf("<div className={utils.cn('p-1')} />")).toEqual(['p-1'])
    expect(tokensOf("<div className={twMerge('p-1', 'p-2')} />")).toEqual(['p-1', 'p-2'])
    expect(tokensOf("<div className={twJoin('p-3')} />")).toEqual(['p-3'])
    expect(tokensOf('<div className={tw`bg-red-500`} />')).toEqual(['bg-red-500'])
  })

  it('reads classes inside the expressions of a template literal', () => {
    expect(tokensOf("<div className={cn(`p-2 ${x ? 'bg-red-500' : ''}`)} />")).toEqual(['p-2', 'bg-red-500'])
  })

  it('unwraps TypeScript wrappers', () => {
    const literal = { type: 'Literal', value: 'bg-red-500' }
    for (const type of ['TSAsExpression', 'TSSatisfiesExpression', 'TSNonNullExpression', 'TSTypeAssertion']) {
      const attribute = { type: 'JSXAttribute', name: { name: 'className' }, value: { type: 'JSXExpressionContainer', expression: { type, expression: literal } } }
      expect(classTokens(attribute).map((t) => t.token)).toEqual(['bg-red-500'])
    }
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

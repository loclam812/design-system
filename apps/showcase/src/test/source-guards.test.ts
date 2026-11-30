import { describe, expect, it } from 'vitest'
import { badSnippets, violations } from './source-guards'

describe('source guards', () => {
  it.each(badSnippets)('catches %s', (snippet, expected) => {
    expect(violations(snippet)).toContain(expected)
  })

  it('ignores anchors and allowed imports', () => {
    expect(violations(`import { A } from 'design-system'\n<a href="#add">x</a>`)).toEqual([])
  })

  it('rejects relative imports unless they are allowed', () => {
    const source = "import { A } from './a'\nimport { B } from '../_shared/b'"
    expect(violations(source)).toEqual(['import ./a', 'import ../_shared/b'])
    expect(violations(source, { allowRelativeImports: true })).toEqual([])
    expect(violations("import { C } from '../b'", { allowRelativeImports: true })).toEqual(['import ../b'])
  })
})

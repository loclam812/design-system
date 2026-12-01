import { describe, expect, it } from 'vitest'
import { summarise } from './lint-freehand.mjs'

describe('summarise', () => {
  it('keeps the design-system findings in line order and counts them per rule', () => {
    const report = {
      diagnostics: [
        { code: 'design-system(no-raw-color)', message: 'bg-white is not a theme colour.', labels: [{ span: { line: 22 } }] },
        { code: 'design-system(no-raw-element)', message: 'Use <Button> from design-system instead of a raw <button>.', labels: [{ span: { line: 9 } }] },
        { code: 'eslint(no-unused-vars)', message: 'unrelated', labels: [{ span: { line: 1 } }] },
        { code: 'design-system(no-raw-color)', message: 'text-gray-900 is not a theme colour.', labels: [{ span: { line: 22 } }] },
      ],
    }
    const config = { rules: { 'design-system/no-raw-element': 'error', 'design-system/no-raw-color': 'error', 'design-system/no-restyle': 'warn' } }
    expect(summarise(report, config)).toEqual({
      rules: ['no-raw-element', 'no-raw-color', 'no-restyle'],
      total: 3,
      byRule: [{ rule: 'no-raw-color', count: 2 }, { rule: 'no-raw-element', count: 1 }],
      findings: [
        { rule: 'no-raw-element', line: 9, message: 'Use <Button> from design-system instead of a raw <button>.' },
        { rule: 'no-raw-color', line: 22, message: 'bg-white is not a theme colour.' },
        { rule: 'no-raw-color', line: 22, message: 'text-gray-900 is not a theme colour.' },
      ],
    })
  })
})

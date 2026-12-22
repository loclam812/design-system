import { describe, expect, it } from 'vitest'
import { summarise } from './lint-freehand.mjs'

describe('summarise', () => {
  it('keeps the baseplate-ui findings in line order and counts them per rule', () => {
    const report = {
      diagnostics: [
        { code: 'baseplate-ui(no-raw-color)', message: 'bg-white is not a theme colour.', labels: [{ span: { line: 22 } }] },
        { code: 'baseplate-ui(no-raw-element)', message: 'Use <Button> from baseplate-ui instead of a raw <button>.', labels: [{ span: { line: 9 } }] },
        { code: 'eslint(no-unused-vars)', message: 'unrelated', labels: [{ span: { line: 1 } }] },
        { code: 'baseplate-ui(no-raw-color)', message: 'text-gray-900 is not a theme colour.', labels: [{ span: { line: 22 } }] },
      ],
    }
    const config = { rules: { 'baseplate-ui/no-raw-element': 'error', 'baseplate-ui/no-raw-color': 'error', 'baseplate-ui/no-restyle': 'warn' } }
    expect(summarise(report, config)).toEqual({
      rules: ['no-raw-element', 'no-raw-color', 'no-restyle'],
      total: 3,
      byRule: [{ rule: 'no-raw-color', count: 2 }, { rule: 'no-raw-element', count: 1 }],
      findings: [
        { rule: 'no-raw-element', line: 9, message: 'Use <Button> from baseplate-ui instead of a raw <button>.' },
        { rule: 'no-raw-color', line: 22, message: 'bg-white is not a theme colour.' },
        { rule: 'no-raw-color', line: 22, message: 'text-gray-900 is not a theme colour.' },
      ],
    })
  })
})

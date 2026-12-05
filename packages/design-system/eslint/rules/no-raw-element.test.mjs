// @vitest-environment node
import { RuleTester } from 'eslint'
import plugin from '../index.mjs'
import rule from './no-raw-element.mjs'

const ruleTester = new RuleTester({ languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } } })

const invalid = (code, component) => ({
  code,
  errors: [{ message: new RegExp(`<${component}>.*design-system`) }],
})

ruleTester.run('no-raw-element', rule, {
  valid: ['<input type="hidden" name="a" />', '<input type={\'hidden\'} />', '<Button />', '<div />'],
  invalid: [
    invalid('<button />', 'Button'),
    invalid('<input />', 'Input'),
    invalid('<input type="checkbox" />', 'Checkbox'),
    invalid('<input type="radio" />', 'RadioGroup'),
    invalid('<input type={"checkbox"} />', 'Checkbox'),
    invalid('<input type={`radio`} />', 'RadioGroup'),
    invalid('<input type="range" />', 'Slider'),
    invalid('<select />', 'Select'),
    invalid('<textarea />', 'Textarea'),
    invalid('<table />', 'Table'),
  ],
})

describe('design-system plugin', () => {
  it('is named design-system and turns no-raw-element on as an error', () => {
    expect(plugin.meta.name).toBe('design-system')
    expect(plugin.configs.recommended.plugins['design-system']).toBe(plugin)
    expect(plugin.configs.recommended.rules['design-system/no-raw-element']).toBe('error')
  })
})

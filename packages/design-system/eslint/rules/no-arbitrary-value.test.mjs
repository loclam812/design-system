// @vitest-environment node
import { RuleTester } from 'eslint'
import plugin from '../index.mjs'
import rule from './no-arbitrary-value.mjs'

const ruleTester = new RuleTester({ languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } } })
const error = { message: /theme token/ }

ruleTester.run('no-arbitrary-value', rule, {
  valid: [
    '<div className="p-4 text-body @3xl:col-span-2 max-w-xl" />',
    '<div className="duration-(--duration-200) ease-(--ease-standard) hover:ease-(--ease-enter)" />',
  ],
  invalid: [
    { code: '<div className="text-[13px]" />', errors: [error] },
    { code: '<div className="[&_svg]:size-4" />', errors: [error] },
    { code: '<div className="w-(--x)" />', errors: [error] },
    { code: '<div className="duration-(--x)" />', errors: [error] },
    { code: '<div className="ease-(--duration-200)" />', errors: [error] },
    { code: '<div className="duration-[200ms]" />', errors: [error] },
    { code: '<div className="grid grid-cols-[110px_1fr]" />', errors: [error] },
    { code: "<div className={cn('max-h-[420px]')} />", errors: [error] },
  ],
})

it('is on as an error in the recommended config', () => {
  expect(plugin.configs.recommended.rules['design-system/no-arbitrary-value']).toBe('error')
})

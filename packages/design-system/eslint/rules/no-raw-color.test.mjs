// @vitest-environment node
import { RuleTester } from 'eslint'
import plugin from '../index.mjs'
import rule, { PALETTE_FAMILIES } from './no-raw-color.mjs'

const ruleTester = new RuleTester({ languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } } })
const error = { message: /AGENTS\.md/ }
const tokens = 'bg-primary bg-primary/40 text-fg-muted text-small text-h2 text-left border-collapse border-2 shadow-primary ring-3 bg-transparent text-current'

ruleTester.run('no-raw-color', rule, {
  valid: [`<div className="${tokens}" />`, '<div style={{ width: 4 }} />', '<div style={{ ...base, width: 4 }} />', "<div style={{ [name]: 'inherit' }} />", "<div style={{ color: 'inherit', fontFamily: 'Red Hat Text' }} />", '<div className="ring-offset-2 ring-offset-bg drop-shadow-md inset-ring-border text-shadow-sm" />'],
  invalid: [
    { code: '<div className="bg-blue-500" />', errors: [error] },
    { code: '<div className="hover:text-red-600/50" />', errors: [error] },
    { code: '<div className="text-white" />', errors: [error] },
    { code: '<div className="border-b-slate-200" />', errors: [error] },
    { code: '<div className="fill-black" />', errors: [error] },
    { code: '<div className="from-mauve-50" />', errors: [error] },
    { code: '<div className="bg-red-500/(--a)" />', errors: [error] },
    { code: '<div className="bg-red-500/[0.3]" />', errors: [error] },
    { code: '<div className="ring-offset-red-500" />', errors: [error] },
    { code: '<div className="inset-shadow-blue-500" />', errors: [error] },
    { code: '<div className="inset-ring-red-500" />', errors: [error] },
    { code: '<div className="text-shadow-red-500" />', errors: [error] },
    { code: '<div className="drop-shadow-red-500" />', errors: [error] },
    { code: "<div style={{ color: 'red' }} />", errors: [error] },
    { code: "<div style={{ ...base, color: 'red' }} />", errors: [error] },
    { code: "<div style={{ [name]: 'red' }} />", errors: [error] },
    { code: '<div style={{ background: `#fff` }} />', errors: [error] },
    { code: "<div style={{ color: 'lab(50 40 30)' }} />", errors: [error] },
    { code: "<div style={{ color: 'color(display-p3 1 0 0)' }} />", errors: [error] },
    { code: "<div style={{ border: '1px solid red' }} />", errors: [error] },
    { code: "<div style={{ color: '#fff' }} />", errors: [error] },
    { code: "<div style={{ background: 'oklch(0.7 0.1 200)' }} />", errors: [error] },
  ],
})

it('knows the 26 Tailwind palette families and is on as an error', () => {
  expect(PALETTE_FAMILIES).toHaveLength(26)
  expect(plugin.configs.recommended.rules['design-system/no-raw-color']).toBe('error')
})

// @vitest-environment node
import { RuleTester } from 'eslint'
import plugin from '../index.mjs'
import rule from './no-arbitrary-value.mjs'

const ruleTester = new RuleTester({ languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } } })
const error = { message: /theme token/ }
const step = { message: /Tailwind default step/ }

ruleTester.run('no-arbitrary-value', rule, {
  valid: [
    "<div style={{ borderRadius: 'var(--radius-md)', gap: 'var(--spacing-2)' }} />",
    '<div className="p-4 text-body @3xl:col-span-2 max-w-xl" />',
    '<div className="duration-(--duration-200) ease-(--ease-standard) hover:ease-(--ease-enter)" />',
    "const f = (cls) => <div className={cls} />",
    "const key = 'a[0]'; <div className={on && 'p-2'} data-k={key} />",
    "const key = 'a[0]'; <div className={cn({ 'mt-1': key }, key && 'p-2')} />",
    "const kind = 'x[0]'; <div className={cn((kind ?? other) && 'p-2')} />",
    "const kind = 'x[0]'; <div className={cn({ 'p-2': kind || other })} />",
    "const m = { a: { 'x[0]': 'p-2' } }; <div className={m.a} />",
    '<div style={{ fontSize: size, padding: gap * 2, margin: `${n}px`, gap: px(4), borderRadius: p.radius }} />',
    '<div style={{ fontSize: on ? 13 : 14, padding: undefined, width: 13, top: 4, lineHeight: 1.3, [name]: 4 }} />',
    '<div style={{ ...base, gap }} />',
    '<Chart padding={13} />',
    '<div className="data-[state=open]:hidden aria-[current=page]:font-medium group-data-[collapsed=true]:hidden" />',
    '<div className="text-display text-body-lg text-micro text-fg text-fg-muted/60 text-center" />',
    '<div className="rounded-sm rounded-md rounded-lg rounded-full rounded-none rounded-t-md rounded-s-none rounded-tl-lg" />',
    '<div className="shadow-sm shadow-md shadow-lg shadow-none shadow-primary shadow-primary/40 shadow-fg/10" />',
    // Outside the check: a step-less utility, other shadow families, font weight, leading and tracking.
    '<div className="rounded shadow inset-shadow-xl drop-shadow-xl font-black leading-7 tracking-widest" />',
  ],
  invalid: [
    { code: '<div className="text-2xl text-sm rounded-2xl rounded-full shadow-2xl" />', errors: [step, step, step, step] },
    { code: '<div className="text-base text-9xl text-lg/7" />', errors: [step, step, step] },
    { code: '<div className="rounded-xl rounded-t-xl rounded-ss-xs rounded-e-4xl" />', errors: [step, step, step, step] },
    { code: '<div className="shadow-2xs shadow-inner shadow-xl/20 md:shadow-xl!" />', errors: [step, step, step, step] },
    { code: "const v = cva('!text-xl'); <div className={v()} />", errors: [step] },
    { code: '<div className="data-[state=open]:p-[13px]" />', errors: [error] },
    { code: '<div className="p-[13px]" />', errors: [error] },
    { code: '<div className="hover:[&_svg]:size-4" />', errors: [error] },
    { code: '<div className="[color:red]" />', errors: [error] },
    { code: '<div className="[&_svg]:ease-(--ease-enter)" />', errors: [error] },
    { code: '<div className="text-[13px]" />', errors: [{ message: /default scale for spacing/ }] },
    { code: "<div style={{ ...(on && { fontSize: 13 }) }} />", errors: [error] },
    { code: "<div style={{ padding: 'var(--x, 13px)' }} />", errors: [error] },
    { code: "<div style={{ fontSize: 13, padding: '13px 7px', borderRadius: 7 }} />", errors: [error, error, error] },
    { code: '<Button style={{ padding: 20, borderRadius: 0 }} />', errors: [error, error] },
    { code: "<div style={{ paddingTop: 1, paddingInlineStart: `2px`, margin: -4, marginBlockEnd: '1rem', gap: 3 }} />", errors: [error, error, error, error, error] },
    { code: "<div style={on && { 'fontSize': 13 }} />", errors: [{ message: /"fontSize: 13"/ }] },
    { code: '<div className="text-[13px]" />', errors: [error] },
    { code: '<div className="[&_svg]:size-4" />', errors: [error] },
    { code: '<div className="w-(--x)" />', errors: [error] },
    { code: '<div className="duration-(--x)" />', errors: [error] },
    { code: '<div className="ease-(--duration-200)" />', errors: [error] },
    { code: '<div className="duration-[200ms]" />', errors: [error] },
    { code: '<div className="grid grid-cols-[110px_1fr]" />', errors: [error] },
    { code: "<div className={cn('max-h-[420px]')} />", errors: [error] },
    { code: "const tone = { info: 'text-[13px]' }; <div className={tone[p.t]} />", errors: [error] },
    { code: "const v = cva('p-[13px]'); <div className={v()} />", errors: [error] },
    { code: "const cls = cn('rounded-[7px]'); <div className={cls} />", errors: [error] },
    { code: "export const v = cva('p-2', { variants: { size: { sm: 'h-[13px]' } } })", errors: [error] },
    { code: "const v = cva('p-2'); <div className={v({ className: 'w-[3px]' })} />", errors: [error] },
    { code: "<div className={`flex p-2 ${on ? 'a' : 'b'} text-[13px]`} />", errors: [error] },
    { code: "const v = cva('p-[13px]', { compoundVariants: [{ class: v() }] })", errors: [error] },
  ],
})

it('is on as an error in the recommended config', () => {
  expect(plugin.configs.recommended.rules['baseplate-ui/no-arbitrary-value']).toBe('error')
})

it('reads a size literal through TypeScript wrappers', () => {
  const value = { type: 'TSAsExpression', expression: { type: 'Literal', value: 13 } }
  const reports = []
  const visitors = rule.create({ report: (report) => reports.push(report.data.token), sourceCode: {} })
  const property = { type: 'Property', computed: false, key: { name: 'fontSize' }, value }
  visitors.JSXAttribute({ type: 'JSXAttribute', name: { name: 'style' }, value: { type: 'ObjectExpression', properties: [property] } })
  expect(reports).toEqual(['fontSize: 13'])
})

// @vitest-environment node
import { RuleTester } from 'eslint'
import { branches } from '../class-names.mjs'
import plugin from '../index.mjs'
import rule, { PALETTE_FAMILIES } from './no-raw-color.mjs'

const ruleTester = new RuleTester({ languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } } })
const error = { message: /AGENTS\.md/ }
const tokens = 'bg-primary bg-primary/40 text-fg-muted text-small text-h2 text-left border-collapse border-2 shadow-primary ring-3 bg-transparent text-current'

ruleTester.run('no-raw-color', rule, {
  valid: [
    '<link rel="mask-icon" href="/pin.svg" color="#5bbad5" />',
    '<clipPath id="c"><rect width="24" fill="white" /></clipPath>', '<mask><g><path fill="#fff" stroke="black" /></g></mask>',`<div className="${tokens}" />`, '<div style={{ [name]: "canvas" }} />', "<div style={{ gridArea: 'canvas', content: 'Mark', fontFamily: 'Field' }} />", "<div style={{ backgroundImage: 'url(/canvas.png)' }} />", '<div style={{ width: 4 }} />', '<div style={{ ...base, width: 4 }} />', "<div style={{ [name]: 'inherit' }} />", "<div style={{ color: 'inherit', fontFamily: 'Red Hat Text' }} />", '<div className="ring-offset-2 ring-offset-bg drop-shadow-md inset-ring-border text-shadow-sm" />',
    "import { tone } from './tone';\n<div className={tone.info} />",
    "const f = (cls) => <div className={cls} />",
    "let cls = 'bg-blue-500'; cls = ''; <div className={cls} />",
    "const label = 'bg-blue-500'; <div title={label} />",
    "const tone = { info: 'bg-blue-500', ok: 'p-2' }; <div className={tone.ok} />",
    '<svg><path fill="currentColor" stroke="none" color="inherit" /><stop stopColor="transparent" /></svg>',
    '<path fill="var(--color-danger)" stroke={on ? "var(--color-primary)" : "none"} />',
    '<path fill="url(#fade)" stroke={tone} color={`var(--color-${name})`} />',
    '<Chart color="red" fill="#fff" />',
    "<div style={{ color: on ? 'var(--color-danger)' : 'inherit', background: on && tone }} />",
    "<div style={{ gridArea: 'tan', content: 'snow' }} />",
    "<div style={{ color: mode === 'red' ? tone : other }} />",
    "<div style={{ color: on === 'red' && tone }} />",
  ],
  invalid: [
    { code: "<div style={{ ...(on && { color: 'red' }) }} />", errors: [error] },
    { code: "<div style={{ background: 'linear-gradient(red, blue)' }} />", errors: [error] },
    { code: '<svg><g fill="white" /></svg>', errors: [error] },
    { code: "<div style={{ color: p.on ? 'red' : '#00f', background: 'tomato' }} />", errors: [error, error, error] },
    { code: "<div style={{ background: 'linear-gradient(tomato, rebeccapurple)' }} />", errors: [error] },
    { code: "<div style={{ color: on && 'red' }} />", errors: [error] },
    { code: "<div style={{ color: tone || '#fff', background: tone ?? (on ? '#000' : tone) }} />", errors: [error, error] },
    { code: "<div style={on ? { color: 'red' } : undefined} />", errors: [error] },
    { code: '<path fill="#ff0000" stroke="red" />', errors: [error, error] },
    { code: '<stop stopColor={on ? "tomato" : "#00f"} />', errors: [error, error] },
    { code: '<svg color={"rgb(0 0 0)"} />', errors: [error] },
    { code: '<path fill={`CanvasText`} />', errors: [error] },
    { code: '<div className="bg-blue-500" />', errors: [error] },
    { code: "<div style={{ background: 'Highlight' }} />", errors: [error] },
    { code: "<div style={{ color: 'highlighttext' }} />", errors: [error] },
    { code: "<div style={{ border: '1px solid CanvasText' }} />", errors: [error] },
    { code: "<div style={{ background: 'color-mix(in srgb, Highlight 50%, transparent)' }} />", errors: [error] },
    { code: "<div style={{ '--mark': 'GrayText' }} />", errors: [error] },
    { code: "<div style={{ filter: 'drop-shadow(0 0 2px Highlight)' }} />", errors: [error] },
    { code: "<div style={{ textEmphasis: 'filled Highlight' }} />", errors: [error] },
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
    { code: "const tone = { info: 'bg-blue-100' }; <div className={tone[p.t]} />", errors: [error] },
    { code: "const v = cva('bg-red-500'); <div className={v()} />", errors: [error] },
    { code: "const cls = cn('bg-red-500'); <div className={cls} />", errors: [error] },
    { code: "export const v = cva('p-2', { variants: { tone: { bad: 'bg-red-500' } }, compoundVariants: [{ tone: 'bad', class: 'text-white' }] })", errors: [error, error] },
    { code: "const cls = 'bg-red-500'; <div className={cls} />", errors: [error] },
    { code: "const cls = `bg-red-500 ${x}`; <div className={`p-2 ${cls}`} />", errors: [error] },
    { code: "const map = { info: { className: 'bg-blue-100' } }; <div className={map[k]?.className} />", errors: [error] },
    { code: "const base = 'bg-red-500'; const cls = cn(base, base); <div className={cls} contentClassName={cn(cls, base)} />", errors: [error] },
    { code: "const tone = { info: 'bg-blue-100' }; <><div className={tone.info} /><div className={tone[k]} /></>", errors: [error] },
    { code: "const a = cn(b, 'bg-red-500'); const b = cn(a); <div className={a} />", errors: [error] },
    { code: "let cls = cn('bg-red-500'); <div className={cls} />", errors: [error] },
    { code: "<div className={`p-2 m-2 ${x} bg-blue-500`} />", errors: [error] },
    { code: "<div className={cn(`flex p-2 ${x} bg-red-500`)} />", errors: [error] },
  ],
})

it('knows the 26 Tailwind palette families and is on as an error', () => {
  expect(PALETTE_FAMILIES).toHaveLength(26)
  expect(plugin.configs.recommended.rules['baseplate-ui/no-raw-color']).toBe('error')
})

it('reads a style object through TypeScript wrappers', () => {
  const object = { type: 'ObjectExpression', properties: [] }
  for (const type of ['TSAsExpression', 'TSSatisfiesExpression', 'TSNonNullExpression']) expect(branches({ type, expression: object })).toEqual([object])
})

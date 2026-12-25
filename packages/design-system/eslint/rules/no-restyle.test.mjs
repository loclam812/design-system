// @vitest-environment node
import { RuleTester } from 'eslint'
import plugin from '../index.mjs'
import rule from './no-restyle.mjs'

const ruleTester = new RuleTester({ languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } } })
const named = "import { Button as B, Card, EmptyState } from 'baseplate-ui';\n"
const namespace = "import * as DS from 'baseplate-ui';\n"
const error = { message: /token.*variant/ }

ruleTester.run('no-restyle', rule, {
  valid: [
    `${named}<Card className="mt-4 w-full col-span-2 grid gap-4 @container" />`,
    `${named}<Card className="-mt-2 sm:hidden" />`,
    `${named}<Card className="inset-0 inset-x-2 inset-s-1" />`,
    `${named}<Card className="text-left md:text-right text-center text-start text-end" />`,
    `${named}<Card className="absolute start-0 end-4 mbs-4 mbe-2 @container/main" />`,
    `${named}<div className="p-4 text-fg" />`,
    "import { Other } from './other';\n<Other className=\"p-4\" />",
    { code: `${named}<Card className="pt-4 text-fg-muted" />`, options: [{ allow: ['text-fg-muted', 'pt-'] }] },
    "const cls = cn('p-4'); <div className={cls} />",
    `${named}const v = cva('mt-2', { variants: { size: { sm: 'w-4' } }, compoundVariants: [{ size: 'sm', class: 'h-4' }], defaultVariants: { size: 'sm' } }); <Card className={v({ size: 'sm' })} />`,
    `${named}const place = { top: 'mt-2' }; <Card className={place[side]} />`,
    `${named}const place = { side: { top: 'mt-2' } }; <Card className={place.side} />`,
    `${named}const side = 'left'; <Card className={\`text-\${side} mt-2\`} />`,
    `${named}const f = (cls) => <Card className={cls} />`,
    `${named}<div style={{ padding: 20 }} />`,
    "import { Other } from './other';\n<Other style={{ padding: 20 }} />",
    { code: `${named}<Card style={{ width }} />`, options: [{ allow: ['style'] }] },
    `${named}<Card className="overflow-hidden overflow-x-auto truncate sr-only md:not-sr-only invisible visible aspect-video whitespace-nowrap" />`,
  ],
  invalid: [
    { code: `${named}<B style={{ padding: 20, borderRadius: 0, background: 'var(--color-danger)' }} />`, errors: [{ message: /"style".*<B>/ }] },
    { code: `${namespace}<DS.Card style={look} />`, errors: [{ message: /"style".*<DS.Card>/ }] },
    { code: `${named}<Card style={{ width: 4 }} />`, options: [{ allow: ['pt-'] }], errors: [{ message: /"style"/ }] },
    { code: `${named}<B className="p-4" />`, errors: [error] },
    { code: `${named}<EmptyState className="border-0" />`, errors: [error] },
    { code: `${named}<Card className="text-body font-medium" />`, errors: [error, error] },
    { code: `${namespace}<DS.Card className="rounded-lg" />`, errors: [error] },
    { code: `${named}<Card className={cn('px-1.5')} />`, errors: [error] },
    { code: `${named}<Card className="inset-ring-2 inset-ring-danger inset-shadow-sm" />`, errors: [error, error, error] },
    { code: `${named}<Card className="absolute left-0 right-0" />`, errors: [error, error] },
    { code: `${named}const tone = { info: 'bg-primary' }; <Card className={tone[p.t]} />`, errors: [error] },
    { code: `${named}const v = cva('p-4'); <Card className={v()} />`, errors: [error] },
    { code: `${named}<Card className={cva('p-4')()} />`, errors: [error] },
    { code: `${named}const cls = cn('p-4'); <><Card className={cls} /><B className={cls} /><div className={cls} /></>`, errors: [error] },
    { code: `${named}const cls = 'p-4'; <Card className={cn(cls, 'mt-2')} />`, errors: [error] },
    { code: `${named}<Card className={\`mt-2 mb-2 \${x} p-4\`} />`, errors: [error] },
  ],
})

it('is on as a warning in the recommended config', () => {
  expect(plugin.configs.recommended.rules['baseplate-ui/no-restyle']).toBe('warn')
})

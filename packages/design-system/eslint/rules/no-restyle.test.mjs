// @vitest-environment node
import { RuleTester } from 'eslint'
import plugin from '../index.mjs'
import rule from './no-restyle.mjs'

const ruleTester = new RuleTester({ languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } } })
const named = "import { Button as B, Card, EmptyState } from 'design-system';\n"
const namespace = "import * as DS from 'design-system';\n"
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
  ],
  invalid: [
    { code: `${named}<B className="p-4" />`, errors: [error] },
    { code: `${named}<EmptyState className="border-0" />`, errors: [error] },
    { code: `${named}<Card className="text-body font-medium" />`, errors: [error, error] },
    { code: `${namespace}<DS.Card className="rounded-lg" />`, errors: [error] },
    { code: `${named}<Card className={cn('px-1.5')} />`, errors: [error] },
    { code: `${named}<Card className="inset-ring-2 inset-ring-danger inset-shadow-sm" />`, errors: [error, error, error] },
    { code: `${named}<Card className="absolute left-0 right-0" />`, errors: [error, error] },
  ],
})

it('is on as a warning in the recommended config', () => {
  expect(plugin.configs.recommended.rules['design-system/no-restyle']).toBe('warn')
})

// @vitest-environment node
import { RuleTester } from 'eslint'
import plugin from '../index.mjs'
import rule from './no-direct-primitive.mjs'

const ruleTester = new RuleTester()
const error = { message: /design-system/ }

ruleTester.run('no-direct-primitive', rule, {
  valid: [
    "import { Button } from 'design-system'",
    "import { useState } from 'react'",
  ],
  invalid: [
    { code: "import { Dialog } from 'radix-ui'", errors: [error] },
    { code: "import * as D from '@radix-ui/react-dialog'", errors: [error] },
    { code: "import { Command } from 'cmdk'", errors: [error] },
    { code: "import { DayPicker } from 'react-day-picker'", errors: [error] },
    { code: "import { toast } from 'sonner'", errors: [error] },
    { code: "import { Button } from '@/components/ui/button'", errors: [error] },
  ],
})

describe('type-only imports', () => {
  it('ignores an import declaration whose importKind is type', () => {
    const report = vi.fn()
    rule.create({ report }).ImportDeclaration({ importKind: 'type', source: { value: 'radix-ui' } })
    expect(report).not.toHaveBeenCalled()
  })
})

it('is on as an error in the recommended config', () => {
  expect(plugin.configs.recommended.rules['design-system/no-direct-primitive']).toBe('error')
})

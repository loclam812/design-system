// @vitest-environment node
import { RuleTester } from 'eslint'
import plugin from '../index.mjs'
import rule from './no-direct-primitive.mjs'

const ruleTester = new RuleTester()
const error = { message: /baseplate-ui/ }

ruleTester.run('no-direct-primitive', rule, {
  valid: [
    "import { Button } from 'baseplate-ui'",
    "import { useState } from 'react'",
    "import { ArrowRightIcon } from '@radix-ui/react-icons'",
    "import { red } from '@radix-ui/colors'",
    "export { Button } from 'baseplate-ui'",
  ],
  invalid: [
    { code: "import { Dialog } from 'radix-ui'", errors: [error] },
    { code: "import * as D from '@radix-ui/react-dialog'", errors: [error] },
    { code: "import { Command } from 'cmdk'", errors: [error] },
    { code: "import { DayPicker } from 'react-day-picker'", errors: [error] },
    { code: "import { toast } from 'sonner'", errors: [error] },
    { code: "import { Button } from '@/components/ui/button'", errors: [error] },
    { code: "export { Dialog } from 'radix-ui'", errors: [error] },
    { code: "export * from 'radix-ui'", errors: [error] },
    { code: "const load = () => import('radix-ui')", errors: [error] },
    { code: "const D = require('radix-ui')", errors: [error] },
  ],
})

describe('type-only imports', () => {
  it('ignores an import declaration whose importKind is type', () => {
    const report = vi.fn()
    rule.create({ report }).ImportDeclaration({ importKind: 'type', source: { value: 'radix-ui' } })
    expect(report).not.toHaveBeenCalled()
  })
})

describe('type-only specifiers', () => {
  const source = { value: 'radix-ui' }
  const type = { importKind: 'type' }

  it('ignores a declaration whose specifiers are all type-only', () => {
    const report = vi.fn()
    rule.create({ report }).ImportDeclaration({ importKind: 'value', specifiers: [type, type], source })
    expect(report).not.toHaveBeenCalled()
  })

  it('still reports when one specifier is a value', () => {
    const report = vi.fn()
    rule.create({ report }).ImportDeclaration({ importKind: 'value', specifiers: [type, { importKind: 'value' }], source })
    expect(report).toHaveBeenCalledOnce()
  })

  const specifiers = (...kinds) => kinds.map((exportKind) => ({ exportKind }))

  it('ignores a re-export whose specifiers are all type-only', () => {
    const report = vi.fn()
    rule.create({ report }).ExportNamedDeclaration({ exportKind: 'value', specifiers: specifiers('type', 'type'), source })
    expect(report).not.toHaveBeenCalled()
  })

  it('still reports a re-export when one specifier is a value', () => {
    const report = vi.fn()
    rule.create({ report }).ExportNamedDeclaration({ exportKind: 'value', specifiers: specifiers('type', 'value'), source })
    expect(report).toHaveBeenCalledOnce()
  })

  it('ignores a type-only re-export', () => {
    const report = vi.fn()
    rule.create({ report }).ExportNamedDeclaration({ exportKind: 'type', source })
    expect(report).not.toHaveBeenCalled()
  })
})

it('is on as an error in the recommended config', () => {
  expect(plugin.configs.recommended.rules['baseplate-ui/no-direct-primitive']).toBe('error')
})

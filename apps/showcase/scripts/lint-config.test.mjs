import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import plugin from 'design-system/eslint'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const config = () => JSON.parse(readFileSync(path.join(root, '.oxlintrc.json'), 'utf8'))

function oxlint(file) {
  try {
    return execFileSync('pnpm', ['exec', 'oxlint', '-c', '.oxlintrc.json', '--format', 'json', file], { cwd: root, encoding: 'utf8' })
  } catch (error) {
    return error.stdout
  }
}

describe('showcase lint config', () => {
  it('uses the recommended severities of the design-system plugin', () => {
    const severities = Object.fromEntries(
      Object.entries(config().rules)
        .filter(([name]) => name.startsWith('design-system/'))
        .map(([name, value]) => [name, Array.isArray(value) ? value[0] : value]),
    )
    expect(severities).toEqual(plugin.configs.recommended.rules)
  })

  it('reports each design-system rule once through oxlint, and nothing else', () => {
    const { diagnostics } = JSON.parse(oxlint('scripts/fixtures/lint-violations.tsx'))
    expect(diagnostics.map((d) => d.code).sort()).toEqual([
      'design-system(no-arbitrary-value)',
      'design-system(no-direct-primitive)',
      'design-system(no-raw-color)',
      'design-system(no-raw-element)',
      'design-system(no-restyle)',
    ])
  })
})

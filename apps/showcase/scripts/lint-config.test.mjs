import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import plugin from 'baseplate-ui/eslint'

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
  it('uses the recommended severities of the baseplate-ui plugin', () => {
    const severities = Object.fromEntries(
      Object.entries(config().rules)
        .filter(([name]) => name.startsWith('baseplate-ui/'))
        .map(([name, value]) => [name, Array.isArray(value) ? value[0] : value]),
    )
    expect(severities).toEqual(plugin.configs.recommended.rules)
  })

  it('reports each baseplate-ui rule once through oxlint, and nothing else', () => {
    const { diagnostics } = JSON.parse(oxlint('scripts/fixtures/lint-violations.tsx'))
    expect(diagnostics.map((d) => d.code).sort()).toEqual([
      'baseplate-ui(no-arbitrary-value)',
      'baseplate-ui(no-direct-primitive)',
      'baseplate-ui(no-raw-color)',
      'baseplate-ui(no-raw-element)',
      'baseplate-ui(no-restyle)',
    ])
  })
})

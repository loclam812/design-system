import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const built = path.join(here, '../dist/theme.css')
const source = path.join(here, '../src/styles/theme.css')

export function colorTokens(css = readFileSync(existsSync(built) ? built : source, 'utf8')) {
  return new Set([...css.matchAll(/--color-([a-z0-9-]+)\s*:/g)].map((match) => match[1]))
}

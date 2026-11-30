import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { auditTheme } from '../../../packages/design-system/scripts/contrast.mjs'

const root = dirname(fileURLToPath(import.meta.url))
const css = readFileSync(join(root, '../../../packages/design-system/src/styles/theme.css'), 'utf8')
const out = join(root, '../src/generated/contrast.json')
const rows = auditTheme(css)
mkdirSync(dirname(out), { recursive: true })
writeFileSync(out, `${JSON.stringify(rows, null, 2)}\n`)
console.log(`contrast.json: ${rows.length} rows`)

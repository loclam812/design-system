import { mkdirSync, readdirSync, readFileSync, realpathSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const JSDOC = /\/\*\*((?:(?!\*\/)[\s\S])*)\*\/\s*export\s+(?:default\s+)?(?:async\s+)?(?:function|const|class|type|interface)\s+(\w+)/g
const RULES_MARKER = /^\s*\*\s*Rules:/gm

export function extractRules(source) {
  const rules = {}
  for (const [, body, name] of source.matchAll(JSDOC)) {
    const lines = body.split('\n').map((line) => line.replace(/^\s*\*\s?/, '').trimEnd())
    const start = lines.findIndex((line) => line.trim() === 'Rules:')
    if (start === -1) continue
    const bullets = []
    for (const line of lines.slice(start + 1)) {
      if (line.startsWith('- ')) bullets.push(line.slice(2).trim())
      else if (line.trim() === '' || line.startsWith('@')) break
      else if (bullets.length) bullets[bullets.length - 1] += ` ${line.trim()}`
    }
    if (bullets.length) rules[name.replace(/Props$/, '')] = bullets
  }
  return rules
}

function walk(dir) {
  return readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry)
    return statSync(path).isDirectory() ? walk(path) : [path]
  })
}

export function extractAll(componentsDir) {
  const rules = {}
  for (const file of walk(componentsDir).sort()) {
    if (!file.endsWith('.tsx') || /\.(test|stories)\.tsx$/.test(file)) continue
    const source = readFileSync(file, 'utf8')
    const found = extractRules(source)
    const expected = (source.match(RULES_MARKER) ?? []).length
    if (Object.keys(found).length !== expected) {
      throw new Error(`${file}: ${expected} Rules blocks but ${Object.keys(found).length} extracted; attach each to an exported function, const, type or interface`)
    }
    Object.assign(rules, found)
  }
  return rules
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  const root = dirname(fileURLToPath(import.meta.url))
  const componentsDir = join(root, '../../../packages/design-system/src/components')
  const out = join(root, '../src/generated/rules.json')
  const rules = extractAll(componentsDir)
  mkdirSync(dirname(out), { recursive: true })
  writeFileSync(out, `${JSON.stringify(rules, null, 2)}\n`)
  console.log(`rules.json: ${Object.keys(rules).length} components`)
}

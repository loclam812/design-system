import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const PREFIX = 'design-system('

export function summarise(report, config) {
  const findings = report.diagnostics
    .filter((d) => d.code.startsWith(PREFIX))
    .map((d) => ({ rule: d.code.slice(PREFIX.length, -1), line: d.labels[0]?.span.line ?? 0, message: d.message }))
    .sort((a, b) => a.line - b.line)
  const counts = new Map()
  for (const { rule } of findings) counts.set(rule, (counts.get(rule) ?? 0) + 1)
  return {
    rules: Object.keys(config.rules).filter((key) => key.startsWith('design-system/')).map((key) => key.slice('design-system/'.length)),
    total: findings.length,
    byRule: [...counts].map(([rule, count]) => ({ rule, count })).sort((a, b) => b.count - a.count),
    findings,
  }
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) {
  const root = join(dirname(fileURLToPath(import.meta.url)), '..')
  const config = JSON.parse(readFileSync(join(root, '.oxlintrc.json'), 'utf8'))
  let output
  try {
    output = execFileSync('oxlint', ['-c', '.oxlintrc.json', '-f', 'json', 'src/home/freehand-card.tsx'], { cwd: root, encoding: 'utf8' })
  } catch (error) {
    // oxlint exits 1 when it finds errors, which the freehand card has on purpose.
    output = error.stdout
  }
  const summary = summarise(JSON.parse(output), config)
  const out = join(root, 'src/generated/freehand-lint.json')
  mkdirSync(dirname(out), { recursive: true })
  writeFileSync(out, `${JSON.stringify(summary, null, 2)}\n`)
  console.log(`freehand-lint.json: ${summary.total} findings`)
}

// @vitest-environment node
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, symlinkSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { auditTheme } from './contrast.mjs'

const css = readFileSync(new URL('../src/styles/theme.css', import.meta.url), 'utf8')

describe('auditTheme', () => {
  it('passes every pair for every tenant and mode in the current theme', () => {
    const rows = auditTheme(css)
    expect(rows).toHaveLength(138)
    expect(rows.filter((row) => !row.pass)).toEqual([])
  })

  it('fails when the light border-strong gets too pale', () => {
    const pale = css.replace(/(--border-strong: oklch\()0\.62/, (_, head) => `${head}0.7`)
    expect(pale).not.toBe(css)
    expect(auditTheme(pale).some((row) => !row.pass)).toBe(true)
  })
})

describe('command line', () => {
  it('runs when started through a symlinked path', () => {
    const link = join(mkdtempSync(join(tmpdir(), 'contrast-')), 'contrast.mjs')
    symlinkSync(fileURLToPath(new URL('./contrast.mjs', import.meta.url)), link)
    const output = execFileSync('node', [link, fileURLToPath(new URL('../src/styles/theme.css', import.meta.url))], { encoding: 'utf8' })
    expect(output).toMatch(/^checked 138 pairs, 0 below the minimum/)
  })
})

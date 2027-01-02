import * as library from 'baseplate-ui'
import { describe, expect, it } from 'vitest'
import rules from '../generated/rules.json'
import { catalog } from './catalog'

const NOT_COMPONENTS = [
  'cn',
  'buttonVariants',
  'badgeVariants',
  'selectTriggerClasses',
  'controlFocusClasses',
  'focusRing',
  'paginationSlots',
  'timeSlots',
  'toLocalDateString',
  'dateProblem',
  'isTime',
  'toast',
  'PortalContainer',
  'EmbeddedScreen',
  'DirectionProvider',
  'LanguageProvider',
  'german',
  'useDirection',
  'inlineKey',
]

const covered = new Set(catalog.flatMap((entry) => entry.exports))
const componentExports = Object.keys(library).filter((name) => !NOT_COMPONENTS.includes(name))

describe('catalog', () => {
  it('covers every value export except the allowlist', () => {
    const missing = componentExports.filter((name) => !covered.has(name))
    expect(missing).toEqual([])
  })

  it('only lists exports the library has', () => {
    expect([...covered].filter((name) => !componentExports.includes(name))).toEqual([])
  })

  it('has unique kebab-case slugs', () => {
    const slugs = catalog.map((entry) => entry.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
    for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
  })

  it('lists each export in one entry only', () => {
    const all = catalog.flatMap((entry) => entry.exports)
    expect(all.filter((name, i) => all.indexOf(name) !== i)).toEqual([])
  })

  it('points ruleKeys at rules that exist', () => {
    for (const entry of catalog) for (const key of entry.ruleKeys ?? []) expect(rules, `${entry.slug}: ${key}`).toHaveProperty(key)
  })

  it('has an Accessibility rule for every entry', () => {
    const missing = catalog
      .filter((entry) => !(entry.ruleKeys ?? [entry.name]).some((key) => (rules as Record<string, string[]>)[key]?.some((rule) => rule.startsWith('Accessibility:'))))
      .map((entry) => entry.slug)
    expect(missing).toEqual([])
  })

  it('gives every entry a demo that imports from the library', async () => {
    for (const entry of catalog) {
      expect(entry.demos.length, entry.slug).toBeGreaterThan(0)
      for (const demo of entry.demos) expect(await demo.loadSource(), `${entry.slug}: ${demo.title}`).toContain("from 'baseplate-ui'")
    }
  })
})

import { existsSync, readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { loadRouteData } from './prerender-heads.mjs'
import { loadAgentInputs, renderAgents, renderTokens } from './build-agents.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const pkgDir = path.resolve(root, '../../packages/design-system')

const input = {
  layouts: [
    {
      slug: 'list',
      title: 'List page',
      summary: 'Use when people scan many records.',
      rules: ['One primary action in the header.'],
      files: [{ name: 'list-page.tsx', source: 'export default function ListPage() {\n  return <div />\n}\n' }],
    },
  ],
  catalog: [{ slug: 'button', name: 'Button', summary: 'Triggers an action.', ruleKeys: ['Button'] }],
  rules: { Button: ['Use one primary button per view.'] },
  tokens: { color: ['bg', 'fg'], text: ['body'], radius: ['md'], shadow: ['sm'], spacing: ['control'], duration: ['150'], ease: ['enter'] },
  dts: { Button: 'dist/components/button/button.d.ts' },
}

describe('renderAgents', () => {
  const files = renderAgents(input)
  const index = files['AGENTS.md']
  const recipe = files['agents/list-page.md']

  it('keeps the index short: golden rules, tokens, layout path, component rules and d.ts pointer', () => {
    expect(index).toContain('## Golden rules')
    expect(index).toContain('Tokens (Tailwind utilities, nothing else): colours `bg|text|border-{bg, fg}`')
    expect(index).toContain('node_modules/design-system/agents/list-page.md')
    expect(index).toContain('- Use one primary button per view.')
    expect(index).toContain('`DirectionProvider`')
    expect(index).toContain('`dist/components/button/button.d.ts`')
    expect(index).not.toContain('return <div />')
  })

  it('tells agents to run the lint, after the golden rules', () => {
    const check = index.indexOf('## Check your work')
    expect(check).toBeGreaterThan(index.indexOf('## Golden rules'))
    expect(check).toBeLessThan(index.indexOf('## Pick a layout'))
    const section = index.slice(check, index.indexOf('## Pick a layout'))
    expect(section).toContain('design-system/eslint')
    expect(section).toContain('jsPlugins')
    expect(section).toContain("Run the project's lint before finishing; fix every `design-system/*` error; treat `no-restyle` warnings as a sign a token or variant is missing.")
  })

  it('puts the recipe source verbatim in its own file, named', () => {
    expect(recipe).toContain('# List page')
    expect(recipe).toContain('- One primary action in the header.')
    expect(recipe).toContain('`list-page.tsx`:\n\n```tsx\nexport default function ListPage() {\n  return <div />\n}\n```')
  })

  it('prefixes sub-component rules and drops duplicates', () => {
    const out = renderAgents({
      ...input,
      catalog: [{ slug: 'page', name: 'Page', summary: 's', ruleKeys: ['Page', 'PageHeader'] }],
      rules: { Page: ['Same.', 'Own.'], PageHeader: ['Same.', 'Same.'] },
    })['AGENTS.md']
    expect(out).toContain('- Same.\n- Own.\n- **PageHeader**: Same.')
  })

  it('falls back to the entry name when ruleKeys is missing and prefixes only later keys', () => {
    const out = renderAgents({
      ...input,
      catalog: [
        { slug: 'input', name: 'Input', summary: 's' },
        { slug: 'dialog', name: 'Dialog', summary: 's', ruleKeys: ['DialogContent'] },
        { slug: 'page', name: 'Page', summary: 's', ruleKeys: ['Page', 'PageHeader'] },
      ],
      rules: { Input: ['Label it.'], DialogContent: ['Needs a title.'], Page: ['P.'], PageHeader: ['H.'] },
    })['AGENTS.md']
    expect(out).toContain('- Label it.')
    expect(out).toContain('- Needs a title.')
    expect(out).toContain('- P.\n- **PageHeader**: H.')
  })

  it('names the first key too when an entry groups several pieces under another name', () => {
    const out = renderAgents({
      ...input,
      catalog: [{ slug: 'page-layouts', name: 'Page layouts', summary: 's', ruleKeys: ['ListLayout', 'FormLayout'] }],
      rules: { ListLayout: ['Children are the Table.'], FormLayout: ['Children are FormSections.'] },
    })['AGENTS.md']
    expect(out).toContain('- **ListLayout**: Children are the Table.\n- **FormLayout**: Children are FormSections.')
  })

  it('is deterministic and every file ends with one newline', () => {
    expect(renderAgents(input)).toEqual(files)
    for (const content of Object.values(files)) expect(content).toMatch(/[^\n]\n$/)
  })
})

describe('generated agent files', () => {
  it('are up to date and agents/ holds nothing else', async () => {
    const { catalog, layouts } = await loadRouteData(root)
    const { pkg, ...inputs } = loadAgentInputs(root)
    const files = renderAgents({ layouts, catalog, ...inputs })
    for (const [name, content] of Object.entries(files)) expect(readFileSync(path.join(pkg, name), 'utf8')).toBe(content)
    const onDisk = readdirSync(path.join(pkg, 'agents')).map((f) => `agents/${f}`)
    expect(onDisk.sort()).toEqual(Object.keys(files).filter((n) => n !== 'AGENTS.md').sort())
  })

  it('point every component at an existing source file', async () => {
    const { catalog } = await loadRouteData(root)
    const { pkg, dts } = loadAgentInputs(root)
    for (const c of catalog) {
      const target = dts[c.exports?.[0] ?? (c.ruleKeys ?? [c.name])[0]]
      expect(target, c.slug).toBeDefined()
      expect(existsSync(path.join(pkg, target.replace(/^dist\//, 'src/').replace(/\.d\.ts$/, '.tsx'))), c.slug).toBe(true)
    }
  })

  it('render rules for every component that has them', async () => {
    const { catalog, layouts } = await loadRouteData(root)
    const { pkg, ...inputs } = loadAgentInputs(root)
    const out = renderAgents({ layouts, catalog, ...inputs })['AGENTS.md']
    for (const c of catalog) {
      if (!(c.ruleKeys ?? [c.name]).some((key) => inputs.rules[key]?.length)) continue
      const section = out.split('### ').find((part) => part.startsWith(`${c.name}\n`))
      expect(section, c.name).toMatch(/\n- /)
    }
  })

  it('read tokens from the theme', () => {
    expect(renderTokens(loadAgentInputs(root).tokens)).toContain('fg-muted')
    expect(renderTokens(loadAgentInputs(root).tokens)).toContain('motion `duration-(--duration-{0, 50, 100, 150, 200, 250, 400})`, `ease-(--ease-{enter, exit, standard})`')
  })
})

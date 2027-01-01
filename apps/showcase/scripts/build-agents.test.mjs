import { existsSync, readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { loadRouteData } from './prerender-heads.mjs'
import { loadAgentInputs, renderAgents, renderReadme, renderTokens } from './build-agents.mjs'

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
  catalog: [{ slug: 'button', name: 'Button', summary: 'Triggers an action.', ruleKeys: ['Button'], exports: ['Button', 'ButtonIcon'] }],
  rules: { Button: ['Use one primary button per view.'] },
  tokens: { color: ['bg', 'fg'], text: ['body'], radius: ['md'], shadow: ['sm'], spacing: ['control'], duration: ['150'], ease: ['enter'] },
  dts: { Button: 'dist/components/button/button.d.ts' },
}

describe('renderAgents', () => {
  const files = renderAgents(input)
  const guide = files['AGENTS.md']
  const recipe = files['agents/list-page.md']

  it('keeps the guide short: golden rules, tokens, layout paths and a list of components, no component rules', () => {
    expect(guide).toContain('## Golden rules')
    expect(guide).toContain('Tokens (Tailwind utilities, nothing else): colours `bg|text|border-{bg, fg}`')
    expect(guide).toContain('| List page | people scan many records. | `node_modules/baseplate-ui/agents/list-page.md` |')
    expect(guide).toContain('`node_modules/baseplate-ui/agents/components/<file>.md`')
    expect(guide).toContain('- `button`: Button. Triggers an action.')
    expect(guide).toContain('`DirectionProvider`')
    expect(guide).not.toContain('Use one primary button per view.')
    expect(guide).not.toContain('return <div />')
  })

  it("puts each component's summary, types, exports and rules in a file of its own", () => {
    expect(files['agents/components/button.md']).toBe(
      '# Button\n\nTriggers an action.\n\nProps: the JSDoc in `node_modules/baseplate-ui/dist/components/button/button.d.ts`.\n\nExports: `Button`, `ButtonIcon`.\n\n- Use one primary button per view.\n',
    )
  })

  it('tells agents to run the lint, after the golden rules', () => {
    const check = guide.indexOf('## Check your work')
    expect(check).toBeGreaterThan(guide.indexOf('## Golden rules'))
    expect(check).toBeLessThan(guide.indexOf('## Pick a layout'))
    const section = guide.slice(check, guide.indexOf('## Pick a layout'))
    expect(section).toContain("Run the project's lint before finishing and fix every `baseplate-ui/*` error.")
    expect(section).toContain('`node_modules/baseplate-ui/README.md`')
  })

  it('tells agents how to build a stand-in when a part is missing', () => {
    expect(guide).toMatch(/When no component fits, ask before building one.*`src\/stand-ins\/`.*issue/)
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
    })['agents/components/page.md']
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
    })
    expect(out['agents/components/input.md']).toContain('- Label it.')
    expect(out['agents/components/dialog.md']).toContain('- Needs a title.')
    expect(out['agents/components/page.md']).toContain('- P.\n- **PageHeader**: H.')
  })

  it('names the first key too when an entry groups several pieces under another name', () => {
    const out = renderAgents({
      ...input,
      catalog: [{ slug: 'page-layouts', name: 'Page layouts', summary: 's', ruleKeys: ['ListLayout', 'FormLayout'] }],
      rules: { ListLayout: ['Children are the Table.'], FormLayout: ['Children are FormSections.'] },
    })['agents/components/page-layouts.md']
    expect(out).toContain('- **ListLayout**: Children are the Table.\n- **FormLayout**: Children are FormSections.')
  })

  it('is deterministic and every file ends with one newline', () => {
    expect(renderAgents(input)).toEqual(files)
    for (const content of Object.values(files)) expect(content).toMatch(/[^\n]\n$/)
  })
})

describe('renderReadme', () => {
  const readme = 'Before.\n\n   <!-- layouts:start -->\n   old\n   <!-- layouts:end -->\n\nAfter.\n'

  it('writes the layout table between its markers, indented like them, and leaves the rest', () => {
    expect(renderReadme(readme, input.layouts)).toBe(
      'Before.\n\n   <!-- layouts:start -->\n   | Intent | Use when | Layout |\n   | --- | --- | --- |\n   | List page | people scan many records. | [/layouts/list](https://baseplate-ui.vercel.app/layouts/list) |\n   <!-- layouts:end -->\n\nAfter.\n',
    )
  })

  it('fails when the markers are gone', () => {
    expect(() => renderReadme('No table here.', input.layouts)).toThrow('layouts:start')
  })
})

describe('generated agent files', () => {
  it('are up to date and agents/ holds nothing else', async () => {
    const { catalog, layouts } = await loadRouteData(root)
    const { pkg, ...inputs } = loadAgentInputs(root)
    const files = renderAgents({ layouts, catalog, ...inputs })
    for (const [name, content] of Object.entries(files)) expect(readFileSync(path.join(pkg, name), 'utf8')).toBe(content)
    const onDisk = readdirSync(path.join(pkg, 'agents'), { recursive: true }).filter((f) => f.endsWith('.md')).map((f) => `agents/${f}`)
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

  it('render rules for every component that has them, in the file the guide names', async () => {
    const { catalog, layouts } = await loadRouteData(root)
    const { pkg, ...inputs } = loadAgentInputs(root)
    const files = renderAgents({ layouts, catalog, ...inputs })
    for (const c of catalog) {
      expect(files['AGENTS.md'], c.slug).toContain(`\n- \`${c.slug}\`: ${c.name}. `)
      if (!(c.ruleKeys ?? [c.name]).some((key) => inputs.rules[key]?.length)) continue
      expect(files[`agents/components/${c.slug}.md`], c.name).toMatch(/\n- /)
    }
  })

  it('keep the guide small enough to load in every session', async () => {
    expect(readFileSync(path.join(pkgDir, 'AGENTS.md')).length).toBeLessThan(16_000)
  })

  it('list every layout in the README', async () => {
    const { layouts } = await loadRouteData(root)
    const readme = readFileSync(path.join(pkgDir, 'README.md'), 'utf8')
    expect(renderReadme(readme, layouts)).toBe(readme)
  })

  it('read tokens from the theme', () => {
    expect(renderTokens(loadAgentInputs(root).tokens)).toContain('fg-muted')
    expect(renderTokens(loadAgentInputs(root).tokens)).toContain('motion `duration-(--duration-{0, 50, 100, 150, 200, 250, 400})`, `ease-(--ease-{enter, exit, standard})`')
  })
})

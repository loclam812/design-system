import { mkdirSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadRouteData } from './prerender-heads.mjs'

const PKG = 'node_modules/baseplate-ui'
const SHOWCASE = 'https://baseplate-ui.vercel.app'

const GOLDEN_RULES = [
  'Compose, never re-create: if a component below exists, read its file and use it.',
  'No raw `button`, `input`, `select`, `textarea`, `table`, `dialog`, `details`, `progress` or `hr`, and no clickable `div` or `span`; use the library components.',
  'Colours, spacing, radius and type come from the theme tokens below, never arbitrary values or hex.',
  'One primary action per view.',
  'State is never carried by a fill or a shadow alone (forced colors removes both): a custom part gets a real border and `focusRing`, not a system colour.',
  'Signed-in pages render inside `AppShell`, whose main area is the `@container` the layouts respond to. The Auth layout sits outside it.',
  'Each page starts from a layout below.',
  "When no component fits, ask before building one, and open an issue for it. If the product cannot wait, build a stand-in in `src/stand-ins/`: use only the library's tokens and parts, name the issue at the top of the file, and delete it when the library ships the real one.",
  'For another language than English, wrap the app in `LanguageProvider` (German: `language={german}`) and set the same `lang` on `<html>`; do not translate the words of a component one by one.',
  'For right-to-left, set `dir` on `<html>` (a `lang` alone is not enough, and a nested `dir="ltr"` island still flips the `rtl:` icons) and wrap the app in `DirectionProvider` with the same value, so keys and chevrons mirror.',
]

const CHECK_YOUR_WORK = [
  '## Check your work',
  "Run the project's lint before finishing and fix every `baseplate-ui/*` error. A `no-restyle` error is a sign that a token or variant is missing: use one that exists, or ask. Moving classes into an import, a parameter or a `let` hides them from the lint without fixing them.",
  `If the lint is not on yet, section 5 of \`${PKG}/README.md\` has the ESLint and oxlint config and what each rule reports.`,
].join('\n\n')

const bullets = (items) => items.map((item) => `- ${item}`).join('\n')
const names = (list) => `{${list.join(', ')}}`

export function readTokens(css) {
  const theme = css.slice(css.indexOf('@theme inline'))
  const group = (prefix) => [...new Set([...theme.matchAll(new RegExp(`--${prefix}-([a-z0-9-]+?)(?:--[a-z-]+)?:`, 'g'))].map((m) => m[1]))]
  const motion = (prefix) => [...new Set([...css.matchAll(new RegExp(`--${prefix}-([a-z0-9]+):`, 'g'))].map((m) => m[1]))]
  return { color: group('color'), text: group('text'), radius: group('radius'), shadow: group('shadow'), spacing: group('spacing'), duration: motion('duration'), ease: motion('ease') }
}

export function renderTokens(t) {
  const parts = [
    `colours \`bg|text|border-${names(t.color)}\``,
    `type \`text-${names(t.text)}\``,
    `radius \`rounded-${names(t.radius)}\``,
    `shadow \`shadow-${names(t.shadow)}\``,
    `control height \`h-${names(t.spacing)}\``,
    `motion \`duration-(--duration-${names(t.duration)})\`, \`ease-(--ease-${names(t.ease)})\``,
    'spacing Tailwind default scale (`p-4`, `gap-2`), never `[...]` values',
  ]
  return `Tokens (Tailwind utilities, nothing else): ${parts.join('; ')}.`
}

export function findDts(componentsDir) {
  const found = {}
  for (const dir of readdirSync(componentsDir, { withFileTypes: true }).filter((d) => d.isDirectory())) {
    for (const file of readdirSync(path.join(componentsDir, dir.name))) {
      if (!file.endsWith('.tsx') || /\.(test|stories)\.tsx$|\.integration\./.test(file)) continue
      const source = readFileSync(path.join(componentsDir, dir.name, file), 'utf8')
      for (const [, name] of source.matchAll(/export\s+(?:default\s+)?(?:function|const|class|type|interface)\s+(\w+)/g)) {
        found[name] ??= `dist/components/${dir.name}/${file.replace(/\.tsx$/, '.d.ts')}`
      }
    }
  }
  return found
}

function ruleLines(c, rules) {
  const keys = c.ruleKeys ?? [c.name]
  const plain = (key) => key === c.name || (key === keys[0] && keys.length === 1)
  const seen = new Set()
  return keys
    .flatMap((key) => (rules[key] ?? []).map((rule) => (plain(key) ? rule : `**${key}**: ${rule}`)))
    .filter((line) => !seen.has(line) && seen.add(line))
}

const useWhen = (layout) => layout.summary.replace(/^Use when /, '')

export function renderAgents({ layouts, catalog, rules, tokens, dts = {} }) {
  const index = [
    '# baseplate-ui — rules for agents',
    'Build screens by composing these components and layouts. Never re-create them. This is the short guide: each layout and each component has a file of its own, to read when you need it.',
  ].join('\n\n')
  const picker = `## Pick a layout\n\nBefore building a page, read its layout file (summary, rules and source to copy).\n\n| Intent | Use when | Layout file |\n| --- | --- | --- |\n${layouts
    .map((l) => `| ${l.title} | ${useWhen(l)} | \`${PKG}/agents/${l.slug}-page.md\` |`)
    .join('\n')}`
  const components = `## Components\n\nBefore using a component, read \`${PKG}/agents/components/<file>.md\`: its rules, its exports and where its props are. A part such as \`TableEmpty\` is in the file of its component; search that folder for its name.\n\n${catalog
    .map((c) => `- \`${c.slug}\`: ${c.name}. ${c.summary}`)
    .join('\n')}`

  const files = {
    'AGENTS.md': `${[index, `## Golden rules\n\n${bullets(GOLDEN_RULES)}`, renderTokens(tokens), CHECK_YOUR_WORK, picker, components].join('\n\n')}\n`,
  }
  for (const l of layouts) {
    const code = l.files.map((f) => `\`${f.name}\`:\n\n\`\`\`tsx\n${f.source.replace(/\n$/, '')}\n\`\`\``).join('\n\n')
    files[`agents/${l.slug}-page.md`] = `# ${l.title}\n\n${l.summary}\n\n${bullets(l.rules)}\n\n${code}\n`
  }
  for (const c of catalog) {
    const types = dts[c.exports?.[0] ?? (c.ruleKeys ?? [c.name])[0]]
    const found = ruleLines(c, rules)
    files[`agents/components/${c.slug}.md`] = `${[
      `# ${c.name}`,
      c.summary,
      types && `Props: the JSDoc in \`${PKG}/${types}\`.`,
      c.exports?.length && `Exports: ${c.exports.map((name) => `\`${name}\``).join(', ')}.`,
      found.length && bullets(found),
    ]
      .filter(Boolean)
      .join('\n\n')}\n`
  }
  return files
}

export function renderReadme(readme, layouts) {
  const block = /^( *)<!-- layouts:start -->\n[^]*?<!-- layouts:end -->$/m
  const indent = readme.match(block)?.[1]
  if (indent === undefined) throw new Error('build-agents: the README has no <!-- layouts:start --> and <!-- layouts:end --> markers')
  const lines = [
    '<!-- layouts:start -->',
    '| Intent | Use when | Layout |',
    '| --- | --- | --- |',
    ...layouts.map((l) => `| ${l.title} | ${useWhen(l)} | [/layouts/${l.slug}](${SHOWCASE}/layouts/${l.slug}) |`),
    '<!-- layouts:end -->',
  ]
  return readme.replace(block, () => lines.map((line) => indent + line).join('\n'))
}

export function loadAgentInputs(root) {
  const pkg = path.resolve(root, '../../packages/design-system')
  return {
    pkg,
    tokens: readTokens(readFileSync(path.join(pkg, 'src/styles/theme.css'), 'utf8')),
    dts: findDts(path.join(pkg, 'src/components')),
    rules: JSON.parse(readFileSync(path.join(root, 'src/generated/rules.json'), 'utf8')),
  }
}

async function main() {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
  const { catalog, layouts } = await loadRouteData(root)
  if (!catalog?.length || !layouts?.length) throw new Error('build-agents: catalog or layouts list is empty')
  const { pkg, ...inputs } = loadAgentInputs(root)
  const files = renderAgents({ layouts, catalog, ...inputs })
  rmSync(path.join(pkg, 'agents'), { recursive: true, force: true })
  mkdirSync(path.join(pkg, 'agents/components'), { recursive: true })
  for (const [name, content] of Object.entries(files)) writeFileSync(path.join(pkg, name), content)
  const readme = path.join(pkg, 'README.md')
  writeFileSync(readme, renderReadme(readFileSync(readme, 'utf8'), layouts))
  console.log(`AGENTS.md: ${layouts.length} layouts, ${catalog.length} components`)
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) await main()

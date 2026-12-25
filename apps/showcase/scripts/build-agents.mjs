import { mkdirSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadRouteData } from './prerender-heads.mjs'

const PKG = 'node_modules/baseplate-ui'

const GOLDEN_RULES = [
  'Compose, never re-create: if a component below exists, use it.',
  'No raw `button`, `input`, `select`, `textarea`, `table`, `dialog`, `details`, `progress` or `hr`, and no clickable `div` or `span`; use the library components.',
  'Colours, spacing, radius and type come from the theme tokens below, never arbitrary values or hex.',
  'One primary action per view.',
  'State is never carried by a fill or a shadow alone (forced colors removes both): a custom part gets a real border and `focusRing`, not a system colour.',
  'Signed-in pages render inside `AppShell`, whose main area is the `@container` the layouts respond to. The Auth layout sits outside it.',
  'Each page starts from a layout below.',
  'When no component fits, ask before building one.',
  'For right-to-left, set `dir` on `<html>` (a `lang` alone is not enough, and a nested `dir="ltr"` island still flips the `rtl:` icons) and wrap the app in `DirectionProvider` with the same value, so keys and chevrons mirror.',
]

const CHECK_YOUR_WORK = [
  '## Check your work',
  "Run the project's lint before finishing; fix every `baseplate-ui/*` error; treat `no-restyle` warnings as a sign a token or variant is missing.",
  'Turn the lint on once per project. ESLint (`eslint.config.js`); for `.ts` and `.tsx` files, list `typescript-eslint`\'s config before it so ESLint has a TypeScript parser:',
  ['```js', "import baseplate from 'baseplate-ui/eslint'", '', 'export default [baseplate.configs.recommended]', '```'].join('\n'),
  'oxlint (`.oxlintrc.json`), which also covers TypeScript 7 projects:',
  [
    '```json',
    '{',
    '  "jsPlugins": ["baseplate-ui/eslint"],',
    '  "rules": {',
    '    "baseplate-ui/no-raw-element": "error",',
    '    "baseplate-ui/no-arbitrary-value": "error",',
    '    "baseplate-ui/no-raw-color": "error",',
    '    "baseplate-ui/no-direct-primitive": "error",',
    '    "baseplate-ui/no-restyle": "warn"',
    '  }',
    '}',
    '```',
  ].join('\n'),
  'The class rules also read `cn`, `clsx`, `cva`, `twMerge` and `twJoin` calls and same-file `const` strings and maps used in `className` (`no-restyle`: only where they reach a component). Imports, parameters and `let` or `var` variables are not followed; moving classes there hides them without fixing them.',
  'Default Tailwind type, radius and shadow steps that are not theme tokens (`text-2xl`, `rounded-xl`, `shadow-2xl`) are reported like arbitrary values.',
  'In a `style` prop, literal font sizes, padding, margin, gap, radius and raw colours are reported too, and a library component takes no `style` at all (`no-restyle`). On other elements, values computed at run time pass.',
  "A project allows extra classes on components with `'baseplate-ui/no-restyle': ['warn', { allow: ['text-fg-muted'] }]` (an entry ending in `-` matches by prefix). Brand differences belong in the theme inputs, not in `className`.",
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

export function renderAgents({ layouts, catalog, rules, tokens, dts = {} }) {
  const index = [
    '# baseplate-ui — rules for agents',
    `Build screens by composing these components and layouts. Never re-create them.`,
  ].join('\n\n')
  const picker = `## Pick a layout\n\nBefore building a page, read its layout file (summary, rules and source to copy).\n\n| Intent | Use when | Layout file |\n| --- | --- | --- |\n${layouts
    .map((l) => `| ${l.title} | ${l.summary} | \`${PKG}/agents/${l.slug}-page.md\` |`)
    .join('\n')}`
  const components = `## Components\n\nProps, sub-components and full rules are in the JSDoc of the \`.d.ts\` file named under each component, relative to \`${PKG}/\`; the export list is \`dist/index.d.ts\`.\n\n${catalog
    .map((c) => {
      const dts_ = dts[c.exports?.[0] ?? (c.ruleKeys ?? [c.name])[0]]
      const found = ruleLines(c, rules)
      return [`### ${c.name}`, c.summary, dts_ ? `\`${dts_}\`` : null, found.length ? bullets(found) : null].filter(Boolean).join('\n\n')
    })
    .join('\n\n')}`

  const files = {
    'AGENTS.md': `${[index, `## Golden rules\n\n${bullets(GOLDEN_RULES)}`, renderTokens(tokens), CHECK_YOUR_WORK, picker, components].join('\n\n')}\n`,
  }
  for (const l of layouts) {
    const code = l.files.map((f) => `\`${f.name}\`:\n\n\`\`\`tsx\n${f.source.replace(/\n$/, '')}\n\`\`\``).join('\n\n')
    files[`agents/${l.slug}-page.md`] = `# ${l.title}\n\n${l.summary}\n\n${bullets(l.rules)}\n\n${code}\n`
  }
  return files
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
  mkdirSync(path.join(pkg, 'agents'), { recursive: true })
  for (const [name, content] of Object.entries(files)) writeFileSync(path.join(pkg, name), content)
  console.log(`AGENTS.md: ${layouts.length} layouts, ${catalog.length} components`)
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) await main()

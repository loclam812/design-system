// @vitest-environment node
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'
import { build } from 'vite'

const root = path.resolve(import.meta.dirname, '..')
const require = createRequire(import.meta.url)
let tmp, out

beforeAll(() => {
  // Inside the package and outside node_modules, so the built modules resolve its dependencies and fall under its `sideEffects`.
  tmp = mkdtempSync(path.join(root, '.package-output-'))
  out = path.join(tmp, 'dist')
  const vite = path.join(path.dirname(require.resolve('vite/package.json')), 'bin/vite.js')
  execFileSync(process.execPath, [vite, 'build', '--outDir', out], { cwd: root, env: { ...process.env, NODE_ENV: 'production' }, stdio: 'pipe' })
}, 60_000)
afterAll(() => rmSync(tmp, { recursive: true, force: true }))

const modules = () => readdirSync(out, { recursive: true }).filter((file) => file.endsWith('.js'))
const read = (file) => readFileSync(path.join(out, file), 'utf8')
const isClient = (file) => /^["']use client["'];/.test(read(file))
const relativeImports = (file) =>
  [...read(file).matchAll(/(?:from|^import)\s*["'](\.[^"']+)["']/gm)].map((match) => path.join(path.dirname(file), match[1]))

/** Each export of the built entry, mapped to the module it comes from. */
function origins() {
  const entry = read('index.js')
  const local = new Map(
    [...entry.matchAll(/import\s*\{([^}]*)\}\s*from\s*["']\.\/([^"']+)["']/g)].flatMap(([, names, file]) =>
      names.split(',').map((name) => [name.trim().split(/\s+as\s+/).pop(), file]),
    ),
  )
  return new Map(
    /export\s*\{([^}]*)\}/.exec(entry)[1].split(',').map((name) => {
      const [binding, exported = binding] = name.trim().split(/\s+as\s+/)
      return [exported, local.get(binding)]
    }),
  )
}

async function bundle(name) {
  const entry = path.join(tmp, `${name}.js`)
  writeFileSync(entry, `export { ${name} } from './dist/index.js'\n`)
  const [{ output }] = await build({
    configFile: false,
    logLevel: 'silent',
    define: { 'process.env.NODE_ENV': '"production"' },
    build: { write: false, minify: true, lib: { entry, formats: ['es'] }, rolldownOptions: { external: /^react(-dom)?($|\/)/ } },
  })
  const code = output.map((chunk) => chunk.code ?? '').join('')
  const ids = output.flatMap((chunk) => chunk.moduleIds ?? [])
  return { code, ids }
}

const from = (ids, pattern) => ids.filter((id) => pattern.test(id))

it('bundles cn without sonner or Radix', async () => {
  const { code, ids } = await bundle('cn')
  expect(from(ids, /node_modules\/(sonner|@radix-ui|radix-ui)\//)).toEqual([])
  expect(code).not.toMatch(/sonner|radix/i)
}, 60_000)

it('bundles Pagination without the German words', async () => {
  const { code } = await bundle('Pagination')
  expect(code).toContain('Next page')
  expect(code).not.toContain('Nächste Seite')
}, 60_000)

it('bundles Button without sonner', async () => {
  const { code, ids } = await bundle('Button')
  expect(from(ids, /node_modules\/sonner\//)).toEqual([])
  expect(code).not.toMatch(/sonner/i)
}, 60_000)

it('leaves the entry, the helpers and the static components callable on the server', () => {
  expect(isClient('index.js')).toBe(false)
  const helpers = [
    'cn', 'focusRing', 'buttonVariants', 'badgeVariants', 'controlFocusClasses', 'selectTriggerClasses',
    'toLocalDateString', 'paginationSlots', 'timeSlots', 'inlineKey', 'isTime',
  ]
  const components = [
    'Badge', 'Card', 'CardHeader', 'CardTitle', 'CardDescription', 'CardContent', 'CardFooter', 'Skeleton', 'EmptyState',
    'StatePage', 'ListLayout', 'FormLayout', 'DetailLayout', 'PageColumns', 'SettingsLayout', 'DashboardLayout',
  ]
  const found = origins()
  expect([...helpers, ...components].filter((name) => !found.has(name) || isClient(found.get(name)))).toEqual([])
})

it('marks every module that uses a hook, a context, an event handler or a client package', () => {
  const client = /\buse[A-Z]\w*|\bcreateContext\b|\bon[A-Z]\w*\s*[:=(]|from\s*["'](radix-ui|sonner|cmdk|react-day-picker)["']/
  // Without the lines that only pass names on: the entry re-exports `useDirection` without calling it.
  const body = (file) => read(file).replace(/^(import\s*\{[^}]*\}\s*from\s*["']\.|export\s*\{|\/\/).*$/gm, '')
  expect(modules().filter((file) => !isClient(file) && client.test(body(file)))).toEqual([])
})

it('imports only server-safe modules from a server-safe module', () => {
  const leaks = modules()
    // The entry only re-exports, and the page layouts only render the client components they import.
    .filter((file) => !['index.js', 'components/page-layout/page-layout.js'].includes(file) && !isClient(file))
    .flatMap((file) => relativeImports(file).filter(isClient).map((target) => `${file} -> ${target}`))
  expect(leaks).toEqual([])
})

it('marks every module but the server-safe ones', () => {
  const list = path.join(root, 'scripts/server-modules.json')
  expect(existsSync(list)).toBe(true)
  const server = JSON.parse(readFileSync(list, 'utf8'))
  expect(modules().filter((file) => !isClient(file)).sort()).toEqual(server.map((name) => `${name}.js`).sort())
})

it('points Tailwind at every built module and nothing else', () => {
  const [, source] = /@source "\.\/([^"]+)"/.exec(readFileSync(path.join(root, 'scripts/build-css.mjs'), 'utf8'))
  const files = readdirSync(out, { recursive: true })
  expect(files.filter((file) => path.matchesGlob(file, source)).sort()).toEqual(modules().sort())
})

it('resolves by require, by the default condition and for its package.json', () => {
  const pkg = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'))
  expect(pkg.exports['.']).toEqual({ types: './dist/index.d.ts', default: './dist/index.js' })
  expect(Object.keys(pkg.exports['.'])[0]).toBe('types')
  expect(pkg).toMatchObject({ types: './dist/index.d.ts', main: './dist/index.js' })
  expect(require.resolve('baseplate-ui/package.json')).toBe(path.join(root, 'package.json'))
})

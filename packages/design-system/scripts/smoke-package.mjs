// Consumes the packed library the way an npm user does; tests in the workspace all resolve it to the source.
// Run `pnpm build` first: it packs the built package.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import { ESLint } from 'eslint'
import { build, runnerImport } from 'vite'

const root = path.resolve(import.meta.dirname, '..')
const require = createRequire(import.meta.url)
const tmp = realpathSync(mkdtempSync(path.join(tmpdir(), 'baseplate-smoke-')))
const fixture = path.join(tmp, 'consumer')
const installed = path.join(fixture, 'node_modules/baseplate-ui')

const run = (command, args, cwd) => {
  try {
    return execFileSync(command, args, { cwd, encoding: 'utf8', stdio: 'pipe' })
  } catch (error) {
    throw new Error(`${path.basename(command)} ${args.join(' ')}\n${error.stdout}${error.stderr}`)
  }
}
const write = (file, text) => writeFileSync(path.join(fixture, file), text)
const read = (file) => readFileSync(path.join(installed, file), 'utf8')
const manifest = (dir) => JSON.parse(readFileSync(path.join(root, dir, 'package.json'), 'utf8'))
const pinned = (name) => `${name}@${manifest(`node_modules/${name}`).version}`

function install() {
  mkdirSync(fixture)
  run('pnpm', ['pack', '--pack-destination', tmp], root)
  const tarball = path.join(tmp, readdirSync(tmp).find((file) => file.endsWith('.tgz')))
  write('package.json', JSON.stringify({ name: 'consumer', private: true, type: 'module' }))
  // The workspace's versions, so a new release of a dependency does not turn this red.
  const packages = ['react', 'react-dom', 'tailwindcss', '@types/react', '@types/react-dom', ...Object.keys(manifest('.').dependencies)]
  run('npm', ['install', '--ignore-scripts', '--no-audit', '--no-fund', tarball, ...packages.map(pinned)], fixture)
}

async function bundle(entry, source, options = {}) {
  write(entry, source)
  const result = await build({
    root: fixture,
    configFile: false,
    logLevel: 'silent',
    define: { 'process.env.NODE_ENV': '"production"' },
    plugins: options.plugins,
    build: {
      write: false,
      rolldownOptions: { input: path.join(fixture, entry), external: /^react(-dom)?($|\/)/, preserveEntrySignatures: 'strict' },
    },
  })
  return result.output
}

const checks = {
  async 'theme.css compiles with the library classes and the theme tokens'() {
    // source(none): with automatic detection on, any @source inside the package makes Tailwind scan all of it, so a wrong one passes.
    write('app.css', '@import "tailwindcss" source(none);\n@import "baseplate-ui/theme.css";\n')
    const output = await bundle('app.js', "import './app.css'\nexport { Button } from 'baseplate-ui'\n", { plugins: [tailwindcss()] })
    const css = output.filter((file) => file.fileName.endsWith('.css')).map((file) => file.source).join('')
    assert.match(css, /\.h-control\b/, 'the class h-control, used only by the built modules, is not in the CSS')
    for (const token of ['--brand-h:', '--control-h:', '--primary:']) assert.ok(css.includes(token), `the token ${token} is not in the CSS`)
  },

  'the packed declarations type-check with moduleResolution bundler and node16'() {
    write(
      'types.ts',
      `import { Button, cn, type ButtonProps } from 'baseplate-ui'
export const props: ButtonProps = { variant: 'primary', className: cn('a', 'b') }
export const button: typeof Button = Button
// @ts-expect-error fails as unused when the declarations degrade to any
export const wrong: ButtonProps = { variant: 'no-such-variant' }
`,
    )
    const tsc = path.join(path.dirname(require.resolve('typescript/package.json')), 'bin/tsc')
    for (const [module, moduleResolution] of [['esnext', 'bundler'], ['node16', 'node16']]) {
      const compilerOptions = { module, moduleResolution, target: 'es2022', lib: ['es2023', 'dom'], jsx: 'react-jsx', strict: true, noEmit: true, types: [] }
      write('tsconfig.json', JSON.stringify({ compilerOptions, files: ['types.ts'] }))
      run(process.execPath, [tsc, '-p', 'tsconfig.json'], fixture)
    }
  },

  async 'Node imports the entry with the same exports as the source'() {
    const script = "console.log(JSON.stringify(Object.keys(await import('baseplate-ui'))))"
    const packed = JSON.parse(run(process.execPath, ['--input-type=module', '-e', script], fixture))
    const { module } = await runnerImport(path.join(root, 'src/index.ts'), { configFile: false, logLevel: 'silent' })
    assert.deepEqual(packed.sort(), Object.keys(module).sort())
  },

  async 'bundling cn leaves out sonner and Radix'() {
    const output = await bundle('cn.js', "export { cn } from 'baseplate-ui'\n")
    const ids = output.flatMap((chunk) => chunk.moduleIds ?? [])
    assert.ok(ids.some((id) => id.includes('/node_modules/tailwind-merge/')), 'the bundle does not hold cn')
    assert.deepEqual(ids.filter((id) => /\/node_modules\/(sonner|@radix-ui|radix-ui)\//.test(id)), [])
  },

  'the entry has no "use client" and a component module has it'() {
    const directive = /^["']use client["'];/
    assert.doesNotMatch(read('dist/index.js'), directive, 'dist/index.js has the directive')
    assert.match(read('dist/components/button/button.js'), directive, 'dist/components/button/button.js lacks the directive')
  },

  async 'baseplate-ui/eslint loads and its recommended config lints'() {
    const entry = createRequire(path.join(fixture, 'package.json')).resolve('baseplate-ui/eslint')
    const { default: plugin } = await import(pathToFileURL(entry))
    const eslint = new ESLint({ cwd: fixture, overrideConfigFile: true, overrideConfig: [plugin.configs.recommended] })
    const [result] = await eslint.lintText('export const A = () => <button className="text-primary" />', { filePath: path.join(fixture, 'a.jsx') })
    assert.deepEqual(result.messages.map((message) => message.ruleId ?? message.message), ['baseplate-ui/no-raw-element'])
  },
}

try {
  install()
  for (const [name, check] of Object.entries(checks)) {
    try {
      await check()
      console.log(`ok     ${name}`)
    } catch (error) {
      process.exitCode = 1
      console.error(`FAILED ${name}\n${error.message}`)
    }
  }
} finally {
  rmSync(tmp, { recursive: true, force: true })
}

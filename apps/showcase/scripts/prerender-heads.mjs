import { realpathSync } from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const SITE = 'Design System'

const escapeHtml = (text) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const titleOf = (page) => (page ? `${page} · ${SITE}` : SITE)

export function buildRoutes({ catalog, examples, layouts }) {
  return [
    { path: '/', title: titleOf(), description: 'Components, tokens and usage rules for a React design system.' },
    { path: '/components', title: titleOf('Components'), description: 'Every component of the library, with live demos, usage rules and code.' },
    ...catalog.map((entry) => ({ path: `/components/${entry.slug}`, title: titleOf(entry.name), description: entry.summary })),
    { path: '/examples', title: titleOf('Examples'), description: 'Complete screens built only from library components, with their source one tab away.' },
    ...examples.map((example) => ({ path: `/examples/${example.slug}`, title: titleOf(example.title), description: example.summary })),
    { path: '/layouts', title: titleOf('Layouts'), description: 'Page layouts by intent: dashboard, list, detail, split view, form, multi-step flow, settings, states and sign-in, built only from library pieces.' },
    ...layouts.map((layout) => ({ path: `/layouts/${layout.slug}`, title: titleOf(layout.title), description: layout.summary })),
    { path: '/foundations', title: titleOf('Foundations'), description: 'Colour, type, spacing, radius, shadow and motion tokens, shown live in the current theme.' },
    { path: '/get-started', title: titleOf('Get started'), description: 'Install the package, import the theme and render your first component.' },
  ]
}

export function renderHead(html, { title, description }) {
  const t = escapeHtml(title)
  const d = escapeHtml(description)
  for (const tag of ['<title>', '<meta name="description"', '</head>']) {
    if (!html.includes(tag)) throw new Error(`prerender-heads: template has no ${tag}`)
  }
  const og = `\n    <meta property="og:title" content="${t}" />\n    <meta property="og:description" content="${d}" />\n  `
  return html
    .replace(/\s*<meta property="og:(?:title|description)"[^>]*>/g, '')
    .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${t}</title>`)
    .replace(/<meta name="description"[^>]*>/, () => `<meta name="description" content="${d}" />`)
    .replace(/\s*<\/head>/, () => `${og}</head>`)
}

export async function loadRouteData(root) {
  const server = await createServer({ root, server: { middlewareMode: true, ws: false, hmr: false }, appType: 'custom', logLevel: 'error' })
  try {
    const [{ catalog }, { examples }, { layouts }] = await Promise.all([
      server.ssrLoadModule('/src/catalog/catalog.ts'),
      server.ssrLoadModule('/src/examples/index.ts'),
      server.ssrLoadModule('/src/layouts/index.ts'),
    ])
    return { catalog, examples, layouts }
  } finally {
    await server.close()
  }
}

async function main() {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
  const dist = path.join(root, 'dist')
  const template = await readFile(path.join(dist, 'index.html'), 'utf8')
  const data = await loadRouteData(root)
  if (!data.catalog?.length || !data.examples?.length || !data.layouts?.length) throw new Error('prerender-heads: catalog, examples or layouts list is empty')
  const routes = buildRoutes(data)

  for (const route of routes) {
    const file = route.path === '/' ? path.join(dist, 'index.html') : path.join(dist, route.path, 'index.html')
    await mkdir(path.dirname(file), { recursive: true })
    await writeFile(file, renderHead(template, route))
  }
  const notFound = { title: titleOf('Not found'), description: 'We could not find that page. It may have moved or never existed.' }
  await writeFile(path.join(dist, '404.html'), renderHead(template, notFound))
  console.log(`prerender-heads: wrote ${routes.length} routes and 404.html`)
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) await main()

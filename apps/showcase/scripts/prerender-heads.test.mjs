import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { buildRoutes, renderHead } from './prerender-heads.mjs'

const data = {
  catalog: [{ slug: 'button', name: 'Button', summary: 'Triggers an action.' }],
  examples: [{ slug: 'sign-in', title: 'Sign in, register, verify', summary: 'A "three-step" flow.' }],
  layouts: [{ slug: 'list', title: 'List page', summary: 's' }],
}

describe('buildRoutes', () => {
  const routes = buildRoutes(data)

  it('lists every known route with the client-side title', () => {
    expect(routes.map((r) => [r.path, r.title])).toEqual([
      ['/', 'Design System'],
      ['/components', 'Components · Design System'],
      ['/components/button', 'Button · Design System'],
      ['/examples', 'Examples · Design System'],
      ['/examples/sign-in', 'Sign in, register, verify · Design System'],
      ['/layouts', 'Layouts · Design System'],
      ['/layouts/list', 'List page · Design System'],
      ['/foundations', 'Foundations · Design System'],
      ['/get-started', 'Get started · Design System'],
    ])
  })
})

describe('buildRoutes descriptions', () => {
  it('uses the layouts page intro for the /layouts description', () => {
    const page = readFileSync('src/pages/layouts-index.tsx', 'utf8')
    const intro = /<PageHeading title="Layouts">(.+)<\/PageHeading>/.exec(page)?.[1]
    expect(buildRoutes(data).find((route) => route.path === '/layouts')?.description).toBe(intro)
  })
})

describe('renderHead', () => {
  const html = '<head><title>x</title><meta name="description" content="old" /></head>'

  it('replaces title and description and adds og tags, escaping quotes', () => {
    const out = renderHead(html, { title: 'A · B', description: 'A "q" <b>' })
    expect(out).toContain('<title>A · B</title>')
    expect(out).toContain('<meta name="description" content="A &quot;q&quot; &lt;b&gt;" />')
    expect(out).toContain('<meta property="og:title" content="A · B" />')
    expect(out).toContain('<meta property="og:description" content="A &quot;q&quot; &lt;b&gt;" />')
    expect(out).not.toContain('old')
  })
})

describe('renderHead robustness', () => {
  const html = '<head><title>x</title><meta name="description" content="old" /></head>'

  it('is idempotent', () => {
    const page = { title: 'A', description: 'B' }
    const once = renderHead(html, page)
    expect(renderHead(once, page)).toBe(once)
  })

  it('throws when the template lacks a tag', () => {
    expect(() => renderHead('<head></head>', { title: 'A', description: 'B' })).toThrow(/prerender-heads/)
  })
})

describe('link preview image', () => {
  const template = readFileSync('index.html', 'utf8')
  const content = (html, property) => new RegExp(`<meta (?:property|name)="${property}" content="([^"]*)"`).exec(html)?.[1]

  it('points every page at a public PNG of the declared size, with alt text', () => {
    const page = renderHead(template, { title: 'A', description: 'B' })
    const url = new URL(content(page, 'og:image') ?? '')
    const png = readFileSync(`public${url.pathname}`)
    expect(url.protocol).toBe('https:')
    expect(png.subarray(1, 4).toString()).toBe('PNG')
    expect([png.readUInt32BE(16), png.readUInt32BE(20)].map(String)).toEqual([content(page, 'og:image:width'), content(page, 'og:image:height')])
    expect(content(page, 'og:image:alt')).toBeTruthy()
    expect(content(page, 'twitter:card')).toBe('summary_large_image')
  })
})

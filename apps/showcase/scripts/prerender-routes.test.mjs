import { describe, expect, it } from 'vitest'
import { routes } from '../src/routes'
import { buildRoutes } from './prerender-heads.mjs'

const collectPaths = (list) => list.flatMap((r) => [...(r.path ? [r.path] : []), ...collectPaths(r.children ?? [])])

describe('prerendered routes match the app routes', () => {
  const prerendered = buildRoutes({
    catalog: [{ slug: 'button', name: 'Button', summary: 's' }],
    examples: [{ slug: 'sign-in', title: 'Sign in', summary: 's' }],
    layouts: [{ slug: 'list', title: 'List page', summary: 's' }],
  }).map((r) => r.path)
  const appPaths = collectPaths(routes).filter((p) => p !== '*')

  it('prerenders every static app path and one page per :slug pattern', () => {
    for (const path of appPaths) {
      if (path.includes(':')) {
        const prefix = path.slice(0, path.indexOf(':'))
        expect(prerendered.some((p) => p.startsWith(prefix))).toBe(true)
      } else {
        expect(prerendered).toContain(path)
      }
    }
  })

  it('prerenders nothing the app does not route', () => {
    const patterns = appPaths.map((p) => new RegExp(`^${p.replace(/:[^/]+/g, '[^/]+')}$`))
    for (const path of prerendered) expect(patterns.some((re) => re.test(path))).toBe(true)
  })
})

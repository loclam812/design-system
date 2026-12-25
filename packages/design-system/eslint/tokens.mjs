import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const built = path.join(here, '../dist/theme.css')
const source = path.join(here, '../src/styles/theme.css')

const themeCss = () => readFileSync(existsSync(built) ? built : source, 'utf8')

export function colorTokens(css = themeCss()) {
  return new Set([...css.matchAll(/--color-([a-z0-9-]+)\s*:/g)].map((match) => match[1]))
}

export function tokenNames(namespace, css = themeCss()) {
  return new Set([...css.matchAll(new RegExp(`--${namespace}-([a-z0-9]+(?:-[a-z0-9]+)*)\\s*:`, 'g'))].map((match) => match[1]))
}

export function motionVariables(css = themeCss()) {
  return new Set([...css.matchAll(/(--(?:duration|ease)-[a-z0-9-]+)\s*:/g)].map((match) => match[1]))
}

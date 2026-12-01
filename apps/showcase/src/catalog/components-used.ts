import { catalog } from './catalog'
import type { CatalogEntry } from './types'

const LIBRARY_IMPORT = /import\s*\{([^}]*)\}\s*from\s*['"]design-system['"]/g

/** The catalog entries a screen's source files import from the library, read from the files themselves so the list never drifts. */
export function componentsUsed(files: { source: string }[]): CatalogEntry[] {
  const names = new Set(
    files.flatMap(({ source }) =>
      [...source.matchAll(LIBRARY_IMPORT)].flatMap((match) => match[1]!.split(',').map((name) => name.trim().replace(/^type\s+/, '').split(/\s+as\s+/)[0]!)),
    ),
  )
  return catalog.filter((entry) => entry.exports.some((name) => names.has(name)))
}

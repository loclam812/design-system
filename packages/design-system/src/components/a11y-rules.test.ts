import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const root = import.meta.dirname
const folders = readdirSync(root, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  // A folder that holds only a design graph is not a component.
  .filter((folder) => readdirSync(join(root, folder)).some((file) => file.endsWith('.tsx')))

function accessibilityLines(folder: string) {
  const sources = readdirSync(join(root, folder)).filter((file) => file.endsWith('.tsx') && !file.includes('.test.'))
  return sources.flatMap((file) =>
    [...readFileSync(join(root, folder, file), 'utf8').matchAll(/\* Rules:([\s\S]*?)\*\//g)].flatMap((block) =>
      block[1]!.split('\n').map((line) => line.replace(/^\s*\*\s?/, '')).filter((line) => line.startsWith('- Accessibility:')),
    ),
  )
}

describe('accessibility criteria', () => {
  it('reads every component folder', () => {
    expect(folders.length).toBeGreaterThan(50)
  })

  it('states each component\'s accessibility criteria in a Rules line ("- Accessibility: …"), so they reach the files agents read', () => {
    const missing = folders.filter((folder) => !accessibilityLines(folder).some((line) => line.length > 60))
    expect(missing).toEqual([])
  })
})

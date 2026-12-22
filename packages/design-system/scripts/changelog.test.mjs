import { readFileSync } from 'node:fs'

it('has a changelog entry for the version in package.json, on top', () => {
  const { version } = JSON.parse(readFileSync('package.json', 'utf8'))
  expect(/^## (\S+)/m.exec(readFileSync('CHANGELOG.md', 'utf8'))?.[1]).toBe(version)
})

import { readFileSync, writeFileSync } from 'node:fs'

// Tailwind does not scan node_modules. The @source line makes a consumer's Tailwind
// read the class names used in the built bundle next to this file.
const theme = readFileSync(new URL('../src/styles/theme.css', import.meta.url), 'utf8')
writeFileSync(new URL('../dist/theme.css', import.meta.url), `@source "./index.js";\n\n${theme}`)

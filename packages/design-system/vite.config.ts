import { readFileSync } from 'node:fs'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as {
  dependencies: Record<string, string>
  peerDependencies: Record<string, string>
}
// The only modules built without "use client": they hold nothing client-only, so a Server Component can call them.
const serverModules: string[] = JSON.parse(readFileSync(new URL('./scripts/server-modules.json', import.meta.url), 'utf8'))

const external = [...Object.keys(pkg.dependencies), ...Object.keys(pkg.peerDependencies)]

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    lib: { entry: 'src/index.ts', formats: ['es'], fileName: (_format, name) => `${name}.js` },
    rolldownOptions: {
      external: (id) => external.some((dep) => id === dep || id.startsWith(`${dep}/`)),
      // One module per source file, so a bundler drops what is not imported and Next.js gets the directive per module.
      output: {
        preserveModules: true,
        preserveModulesRoot: 'src',
        banner: (chunk) => (serverModules.includes(chunk.fileName.replace(/\.js$/, '')) ? '' : '"use client";'),
      },
    },
    sourcemap: true,
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./vitest.setup.ts'],
    testTimeout: 15000,
    include: ['src/**/*.test.{ts,tsx}', 'scripts/**/*.test.mjs', 'eslint/**/*.test.mjs'],
  },
})

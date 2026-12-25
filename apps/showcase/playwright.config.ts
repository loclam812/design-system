import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: 'http://localhost:4179', ...devices['Desktop Chrome'], reducedMotion: 'reduce' },
  projects: [
    { name: 'chromium' },
    // Firefox starts each page slower, so a loaded machine passes the default limits.
    { name: 'firefox', testMatch: 'forced-colors.spec.ts', use: { browserName: 'firefox' }, timeout: 90_000, expect: { timeout: 15_000 } },
  ],
  webServer: { command: 'pnpm exec vite preview --port 4179 --strictPort', url: 'http://localhost:4179', reuseExistingServer: !process.env.CI },
})
